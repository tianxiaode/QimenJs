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
import { EventForwarder } from '@/component-core/engine';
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
     * domEvents — 委托子组件事件，通过 entities/bridges 直接转发
     *
     * click: Button 点击 → entities/bridges '[action]' 自动转发实体/桥接事件
     * change: NumberInput (pageNum) change → entities/bridges 'pagechange' 自动转发
     * handler 只做本地状态更新 + 兼容 emit
     */
    domEvents: DomEventsMap | undefined = {
        click: { path: '[items]', handler: '_onButtonClick', entities: '[action]', bridges: ['[action]'] },
        change: { path: 'pageNum', handler: '_onPageNumChange', entities: 'pagechange', bridges: ['pagechange'] },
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
     * pageNum input change handler（domEvents 委托触发）。
     * 原生 DOM change 事件冒泡到 Toolbar el，沿 path 'pageNum' 定位子组件。
     * entities/bridges 已自动转发 pagechange，这里只做分页状态更新 + 兼容 emit。
     */
    _onPageNumChange(domEvt: any): void {
        const pageNumItem = domEvt?.targetComponent ?? this._findItemByName('pageNum');
        if (!pageNumItem) return;

        const value = pageNumItem.value;
        const page = parseInt(value, 10);
        if (!isNaN(page) && page >= 1) {
            (this as any).currentPage = page;
        }

        // 兼容 emit
        (this as any).emit(PAGINATION_EVENTS.CHANGE, {
            action: 'pageNumChange',
            page: (this as any)._currentPage,
        });
    }

    /**
     * 表单事件（pageSize 选择）
     *
     * pageNum 的 change 已通过 domEvents 委托处理（_onPageNumChange）。
     * pageSize 的 select:change 是组件级事件（非 DOM 事件），无法被 domEvents 委托，
     * 需直接监听子组件事件，通过 EventForwarder 转发 entities/bridges。
     */
    _setupFormEvents(): void {
        const pageSizeItem = this._findItemByName('pageSize');
        if (pageSizeItem) {
            pageSizeItem.on('select:change', (data: any) => {
                (this as any).pageSize = data?.value;

                // 通过 EventForwarder 转发 entities/bridges
                EventForwarder.forward(
                    this,
                    { entities: 'pagechange', bridges: ['pagechange'] },
                    { action: 'pageSizeChange', pageSize: data?.value }
                );

                // 兼容 emit
                (this as any).emit(PAGINATION_EVENTS.CHANGE, {
                    action: 'pageSizeChange',
                    pageSize: data?.value,
                });
            });
        }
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
