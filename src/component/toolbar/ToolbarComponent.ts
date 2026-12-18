/**
 * ToolbarComponent 工具栏组件
 *
 * 从 ItemGroupStaticComponent 派生，支持两种使用方式：
 *   1. 基础工具栏：传 items 数组，放置自定义按钮组
 *   2. 声明式配置：传 pagination + crud 对象，自动生成分页/CRUD 按钮
 *
 * 声明式配置示例：
 * ```ts
 * const toolbar = new ToolbarComponent({
 *     entityKey: 'users',
 *     pagination: 'full',  // 或 'minimal' / { firstPage: true, ... }
 *     crud: 'full',        // 或 'minimal' / { create: true, ... }
 * });
 * ```
 *
 * 能力（类级 use() 一次）：
 *   - DomainAbility：this.domainConfig 访问域配置（pageSize / pagesizes）
 *   - PaginationStateAbility：分页状态管理（currentPage/totalPages/totalRecords）
 *   - EntitySyncAbility：实体事件同步（list:loading/list:success/listed）
 *
 * 实体事件监听（有 entityKey 时自动启用）：
 *   - list:loading（true/false）→ 加载中禁用 CRUD + 翻页按钮，加载完恢复
 *   - list:success（RequestContext）→ 从 ctx.data.total 提取总数
 *   - listed（items）→ 列表已刷新
 */

import { ItemGroupStaticComponent } from '../itemgroup/ItemGroupStaticComponent';
import { DomEventsMap, type ListenItem } from '@qimenjs/component-core';
import { CRUD_EVENTS, PAGINATION_EVENTS } from '../../events/component-events';
import { DomainAbility } from '../../system-abilities/system/DomainAbility';
import {
    createPaginationItems,
    resolvePaginationConfig,
    PAGINATION_ITEM_NAMES,
} from './pagination-items';
import {
    createCrudItems,
    resolveCrudConfig,
    CRUD_ITEM_NAMES,
} from './crud-items';
import { PaginationStateAbility } from './abilities/PaginationStateAbility';
import { EntitySyncAbility } from './abilities/EntitySyncAbility';
import { Definitions } from '@/composable';
import './toolbar.css';

// ══════════════════════════════════════════════════════════════
// defs 定义
// ══════════════════════════════════════════════════════════════

const ToolbarComponentDefs: Definitions = {
    options: {
        domain: null,
        pagination: null,
        crud: null,
        entityKey: null,
    },
} as const;

// ══════════════════════════════════════════════════════════════
// ToolbarComponent
// ══════════════════════════════════════════════════════════════

class ToolbarComponent extends ItemGroupStaticComponent {
    static type = 'toolbar';

    get defaultOptions(): Record<string, any> {
        return { direction: 'horizontal', gap: '4px' };
    }

    /**
     * domEvents — 委托 Button 点击，按 action 转发实体事件
     *
     * entities: '[action]' → 用 item.action 作为事件名，entityEmit 到 entityKey 对应实体
     * handler: '_onButtonClick' → 本地分页状态更新 + emit 组件级事件
     */
    domEvents: DomEventsMap | undefined = {
        click: { path: '[items]', handler: '_onButtonClick', entities: '[action]' },
    };

    /**
     * listens — 声明式订阅实体事件（仅 entityKey 存在时生效）
     */
    listens: ListenItem[] = [
        {
            entity: true,
            events: {
                'list:loading': '_onListLoading',
                'list:success': '_onListSuccess',
                listed: '_onListed',
            },
        },
    ];

    onAfterInit(): void {
        this.addCls('q-toolbar');
        (this as any).itemContainer?.el?.classList.add('q-toolbar__items');

        super.onAfterInit();

        // 合并声明式 pagination/crud 展开项与 items 自定义项，重新 setItems
        const mergedItems = this._resolveMergedItems();
        if (mergedItems.length > 0) (this as any).setItems(mergedItems);

        this._setupFormEvents();
        (this as any)._syncPageBtnStates?.();
    }

    /**
     * 合并声明式 pagination / crud 展开项与 props.items 自定义项。
     * 顺序：pagination（order 100-170）→ 自定义 items → crud（order 200-260）。
     */
    _resolveMergedItems(): Record<string, any>[] {
        const paginationConfig = (this as any).getData('pagination');
        const crudConfig = (this as any).getData('crud');

        const merged: Record<string, any>[] = [];

        if (paginationConfig !== null && paginationConfig !== undefined && paginationConfig !== false) {
            const resolved = resolvePaginationConfig(paginationConfig);
            merged.push(
                ...createPaginationItems(resolved ?? undefined, {
                    defaultPageSize: (this as any).pageSize,
                    pageSizes: (this as any).pageSizes,
                })
            );
        }

        const items = (this as any).getData('items');
        if (items && items.length > 0) merged.push(...items);

        if (crudConfig !== null && crudConfig !== undefined && crudConfig !== false) {
            const resolved = resolveCrudConfig(crudConfig);
            merged.push(...createCrudItems(resolved ?? undefined));
        }

        return merged;
    }

    /**
     * Button 点击 handler（domEvents 委托触发）。
     * entities: '[action]' 已自动把 action 转发为实体事件，
     * 这里只负责本地分页状态更新 + emit 组件级事件供外部消费者监听。
     */
    _onButtonClick(domEvt: any): void {
        const item = (this as any).getTargetItem?.(domEvt?.target);
        if (!item) return;

        const action = item.component?.action;
        if (!action) return;

        if (PAGINATION_ITEM_NAMES.has(action)) {
            if (action === 'firstPage') {
                (this as any).currentPage = 1;
            } else if (action === 'prevPage') {
                (this as any).currentPage = Math.max(1, (this as any)._currentPage - 1);
            } else if (action === 'nextPage') {
                (this as any).currentPage = (this as any)._totalPages
                    ? Math.min((this as any)._totalPages, (this as any)._currentPage + 1)
                    : (this as any)._currentPage + 1;
            } else if (action === 'lastPage') {
                (this as any).currentPage = (this as any)._totalPages || (this as any)._currentPage;
            }

            (this as any).emit(PAGINATION_EVENTS.CHANGE, {
                action,
                page: (this as any)._currentPage,
            });
        } else if (CRUD_ITEM_NAMES.has(action)) {
            (this as any).emit(CRUD_EVENTS.ACTION, { action });
        }
    }

    /**
     * 表单事件（pageNum 输入 / pageSize 选择）
     */
    _setupFormEvents(): void {
        (this as any).on('pageNumInputChange', (data: any) => {
            const page = parseInt(data?.formValue, 10);
            if (!isNaN(page) && page >= 1) (this as any).currentPage = page;
        });

        (this as any).on('pageSizeSelectChange', (data: any) => {
            (this as any).pageSize = data?.formValue;
            (this as any).emit(PAGINATION_EVENTS.CHANGE, {
                action: 'pageSizeChange',
                pageSize: data?.formValue,
            });
        });
    }

    /**
     * 按 name 查找子项组件
     */
    _findItemByName(name: string): any {
        for (const component of (this as any).items ?? []) {
            if (component?.name === name) return component;
        }
        return null;
    }

    /**
     * 组件 update（props 变更，重写基类）
     */
    update(props?: Record<string, any>): void {
        super.update(props);

        if (
            props?.pagination !== undefined ||
            props?.crud !== undefined ||
            props?.items !== undefined
        ) {
            const merged = this._resolveMergedItems();
            (this as any).clear();
            if (merged.length > 0) (this as any).setItems(merged);
        }
    }
}

// 类级 use() 一次
ToolbarComponent.use([DomainAbility, PaginationStateAbility, EntitySyncAbility]);
ToolbarComponent.define(ToolbarComponentDefs);

export { ToolbarComponent };
