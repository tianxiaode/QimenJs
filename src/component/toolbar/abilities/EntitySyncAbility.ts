/**
 * EntitySyncAbility — 实体事件同步能力
 *
 * 为 Toolbar 提供实体事件监听与分页状态同步：
 * - list:loading（true/false）→ 加载中禁用按钮
 * - list:success（RequestContext）→ 从 ctx.data.total 更新 totalRecords/totalPages
 * - listed（items）→ 刷新分页显示
 *
 * 通过 Toolbar.use([EntitySyncAbility]) 挂载。
 * this 指向宿主（ToolbarComponent 实例）。
 *
 * 仅当 Toolbar 配置了 entityKey 时生效（listens 声明式订阅由 ListensEngine 处理）。
 */

import type { AbilityDefinition } from '@/composable';

const DEFAULT_PAGE_SIZE = 20;

export const EntitySyncAbility: AbilityDefinition = {
    /**
     * list:loading（true/false）→ 加载中禁用按钮，加载完恢复
     */
    _onListLoading(loading: any): void {
        (this as any)._loading = !!loading;
        (this as any)._syncLoadingBtnStates?.();
    },

    /**
     * list:success（RequestContext）→ 提取 total 更新 totalRecords/totalPages
     */
    _onListSuccess(ctx: any): void {
        const total = ctx?.data?.total ?? ctx?.total;
        if (typeof total === 'number') {
            (this as any)._totalRecords = total;
            const size = (this as any).pageSize || DEFAULT_PAGE_SIZE;
            (this as any)._totalPages = Math.ceil(total / size) || 0;
            (this as any)._updatePageDisplay?.();
            (this as any)._updateTotalRecordsDisplay?.();
            (this as any)._syncPageBtnStates?.();
        }
    },

    /**
     * listed（items）→ 列表刷新，同步分页显示
     */
    _onListed(): void {
        (this as any)._updatePageDisplay?.();
        (this as any)._updateTotalRecordsDisplay?.();
        (this as any)._syncPageBtnStates?.();
    },
};
