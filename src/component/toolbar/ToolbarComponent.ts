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
import { CRUD_EVENTS, PAGINATION_EVENTS, TOOLBAR_EVENTS } from '../../events/component-events';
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
     * click: Button 点击 → entities/bridges '[action]' 自动转发
     * change: 所有子组件 DOM change → entities/bridges 'toolbarchange' 统一转发（debounce 300ms）
     *         子组件需设置 action 属性，domEvt.action 自动注入事件数据
     */
    domEvents: DomEventsMap | undefined = {
        click: { path: '[items]', handler: '_onButtonClick', entities: '[action]', bridges: ['[action]'] },
        change: {
            path: '[items]',
            entities: TOOLBAR_EVENTS.CHANGE,
            bridges: [TOOLBAR_EVENTS.CHANGE],
            debounce: 300,
        },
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
     * 表单事件 — 监听子组件事件做本地状态更新
     *
     * domEvents 的 change 规则无 handler，直接通过 entities/bridges 转发 toolbarchange。
     * 这里只负责本地分页状态更新 + 兼容 emit，不负责转发（转发由 domEvents 自动完成）。
     *
     * pageNum: 监听 NumberInputComponent 的组件级 change 事件
     * pageSize: 监听 SelectComponent 的组件级 select:change 事件（非 DOM 事件，无法被 domEvents 委托），
     *           需通过 EventForwarder.forward 手动转发 toolbarchange。
     */
    _setupFormEvents(): void {
        // pageNum change — 本地状态更新
        const pageNumItem = this._findItemByName('pageNum');
        if (pageNumItem) {
            pageNumItem.on('change', (data: any) => {
                const page = parseInt(data?.value, 10);
                if (!isNaN(page) && page >= 1) {
                    (this as any).currentPage = page;
                }
                // 兼容 emit
                (this as any).emit(PAGINATION_EVENTS.CHANGE, {
                    action: 'pageNumChange',
                    page: (this as any)._currentPage,
                });
            });
        }

        // pageSize select:change — 本地状态更新 + EventForwarder 转发
        const pageSizeItem = this._findItemByName('pageSize');
        if (pageSizeItem) {
            pageSizeItem.on('select:change', (data: any) => {
                (this as any).pageSize = data?.value;

                // 通过 EventForwarder 转发（与 domEvents change 统一事件名）
                EventForwarder.forward(
                    this,
                    { entities: TOOLBAR_EVENTS.CHANGE, bridges: [TOOLBAR_EVENTS.CHANGE] },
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
     * 根据 action 获取子项组件实例
     *
     * action 与 name 在内置按钮中一致（create/edit/delete/refresh/save/import/export/
     * firstPage/prevPage/nextPage/lastPage），自定义按钮也可设置 action。
     */
    getItem(action: string): any {
        return this._findItemByName(action);
    }

    /**
     * 根据 action 禁用/启用子项
     *
     * 设置 item.disable = true 会触发 _onDisableOptionChange，
     * 添加 disabled CSS class + 阻止 domEvents 委托事件触发。
     */
    setItemDisabled(action: string, disabled: boolean): void {
        const item = this._findItemByName(action);
        if (item) {
            item.disable = disabled;
        }
    }

    /**
     * 根据 action 隐藏/显示子项
     *
     * 设置 item.hidden = true 会触发 _onHiddenOptionChange（如有），
     * 添加 hidden CSS class，子项不可见但保留 DOM 占位。
     */
    setItemHidden(action: string, hidden: boolean): void {
        const item = this._findItemByName(action);
        if (item) {
            item.hidden = hidden;
        }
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
