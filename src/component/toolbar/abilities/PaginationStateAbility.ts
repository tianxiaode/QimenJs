/**
 * PaginationStateAbility — 分页状态管理能力
 *
 * 为 Toolbar 提供分页状态管理：
 * - currentPage / totalPages / totalRecords / pageSize / pageSizes 属性
 * - _syncPageBtnStates / _updatePageDisplay / _updateTotalRecordsDisplay 内部方法
 * - syncState / setPageInfo 便捷方法
 *
 * 通过 Toolbar.use([PaginationStateAbility]) 挂载。
 * this 指向宿主（ToolbarComponent 实例）。
 */

import type { AbilityDefinition } from '@/composable';
import type { ToolbarState } from '../types';
import { PAGINATION_ITEM_NAMES } from '../pagination-items';
import { CRUD_ITEM_NAMES } from '../crud-items';

// 兜底默认值，与 DomainPagingAbility 对齐
const DEFAULT_PAGE_SIZE = 20;
const DEFAULT_PAGE_SIZES = [10, 20, 50, 100];

export const PaginationStateAbility: AbilityDefinition = {
    // ══════════════════════════════════════════════════════════════
    // 状态字段
    // ══════════════════════════════════════════════════════════════

    _currentPage: 1,
    _totalPages: 0,
    _totalRecords: 0,
    _loading: false,

    // ══════════════════════════════════════════════════════════════
    // pageSize / pageSizes（domainConfig 兜底，首次读时固化）
    // ══════════════════════════════════════════════════════════════

    get pageSize(): number {
        const config = (this as any).domainConfig;
        const value = config?.pageSize ?? DEFAULT_PAGE_SIZE;
        Object.defineProperty(this, 'pageSize', {
            value,
            writable: true,
            configurable: true,
            enumerable: true,
        });
        return value;
    },
    set pageSize(v: number) {
        Object.defineProperty(this, 'pageSize', {
            value: v,
            writable: true,
            configurable: true,
            enumerable: true,
        });
        const item = (this as any)._findItemByName?.('pageSize');
        if (item && typeof item.setValue === 'function') item.setValue(v);
    },

    get pageSizes(): number[] {
        const config = (this as any).domainConfig;
        const value = config?.pagesizes ?? DEFAULT_PAGE_SIZES;
        Object.defineProperty(this, 'pageSizes', {
            value,
            writable: true,
            configurable: true,
            enumerable: true,
        });
        return value;
    },
    set pageSizes(v: number[]) {
        Object.defineProperty(this, 'pageSizes', {
            value: v,
            writable: true,
            configurable: true,
            enumerable: true,
        });
        const item = (this as any)._findItemByName?.('pageSize');
        if (item && typeof item.setOptions === 'function') {
            item.setOptions(v.map(s => ({ label: String(s), value: s })));
        }
    },

    // ══════════════════════════════════════════════════════════════
    // 分页状态属性
    // ══════════════════════════════════════════════════════════════

    get currentPage(): number {
        return (this as any)._currentPage;
    },
    set currentPage(v: number) {
        (this as any)._currentPage = v;
        (this as any)._updatePageDisplay();
        (this as any)._syncPageBtnStates();
    },

    get totalPages(): number {
        return (this as any)._totalPages;
    },
    set totalPages(v: number) {
        (this as any)._totalPages = v;
        (this as any)._updatePageDisplay();
        (this as any)._syncPageBtnStates();
    },

    get totalRecords(): number {
        return (this as any)._totalRecords;
    },
    set totalRecords(v: number) {
        (this as any)._totalRecords = v;
        (this as any)._updateTotalRecordsDisplay();
    },

    get loading(): boolean {
        return (this as any)._loading;
    },

    // ══════════════════════════════════════════════════════════════
    // 便捷方法
    // ══════════════════════════════════════════════════════════════

    /**
     * 批量同步状态：{ page, totalPages, totalRecords, pageSize }。
     */
    syncState(state: ToolbarState): void {
        if (state?.page !== undefined) (this as any)._currentPage = state.page;
        if (state?.totalPages !== undefined) (this as any)._totalPages = state.totalPages;
        if (state?.totalRecords !== undefined) (this as any)._totalRecords = state.totalRecords;
        if (state?.pageSize !== undefined) (this as any).pageSize = state.pageSize;
        (this as any)._updatePageDisplay();
        (this as any)._updateTotalRecordsDisplay();
        (this as any)._syncPageBtnStates();
    },

    /** 批量设置分页信息并刷新显示（syncState 的便捷别名） */
    setPageInfo(page: number, totalPages: number, totalRecords: number): void {
        this.syncState({ page, totalPages, totalRecords });
    },

    // ══════════════════════════════════════════════════════════════
    // 内部方法
    // ══════════════════════════════════════════════════════════════

    _updatePageDisplay(): void {
        const pageNumItem = (this as any)._findItemByName?.('pageNum');
        if (pageNumItem) pageNumItem.numValue = (this as any)._currentPage;
        const pageTotalItem = (this as any)._findItemByName?.('pageTotal');
        if (pageTotalItem) {
            pageTotalItem.text =
                `${(this as any)._currentPage}/${(this as any)._totalPages}`;
        }
    },

    _updateTotalRecordsDisplay(): void {
        const totalItem = (this as any)._findItemByName?.('totalRecords');
        if (totalItem) totalItem.text = `${(this as any)._totalRecords}`;
    },

    /**
     * 根据当前页/总页禁用首尾翻页按钮。
     */
    _syncPageBtnStates(): void {
        if ((this as any)._loading) return; // 加载中已全部禁用
        const cur = (this as any)._currentPage ?? 1;
        const total = (this as any)._totalPages ?? 0;

        const atFirst = cur <= 1;
        const atLast = total > 0 && cur >= total;

        const first = (this as any)._findItemByName?.('firstPage');
        const prev = (this as any)._findItemByName?.('prevPage');
        const next = (this as any)._findItemByName?.('nextPage');
        const last = (this as any)._findItemByName?.('lastPage');

        first && (first.disabled = atFirst);
        prev && (prev.disabled = atFirst);
        next && (next.disabled = atLast);
        last && (last.disabled = atLast);
    },

    /**
     * 加载中禁用所有 CRUD + 翻页按钮，加载完恢复。
     */
    _syncLoadingBtnStates(): void {
        const loading = !!(this as any)._loading;
        const names = [
            ...Array.from(PAGINATION_ITEM_NAMES),
            ...Array.from(CRUD_ITEM_NAMES),
        ];
        for (const name of names) {
            const item = (this as any)._findItemByName?.(name);
            if (item) item.disabled = loading;
        }
        if (!loading) (this as any)._syncPageBtnStates();
    },

    // ══════════════════════════════════════════════════════════════
    // 按钮状态便捷方法
    // ══════════════════════════════════════════════════════════════

    /**
     * 批量更新多个按钮状态（enable/hidden/cls/iconCls）。
     */
    updateItemStates(states: Record<string, any>): void {
        for (const [name, s] of Object.entries(states ?? {})) {
            const item = (this as any)._findItemByName?.(name);
            if (!item) continue;
            if (s.enabled !== undefined) item.disabled = !s.enabled;
            if (s.hidden !== undefined) item.hidden = s.hidden;
            if (s.cls !== undefined) {
                typeof item.addCls === 'function' && item.addCls(s.cls);
            }
            if (s.iconCls !== undefined) item.icon = s.iconCls;
        }
    },

    /**
     * 批量设置按钮 enable 状态。
     */
    setItemStates(map: Record<string, boolean>): void {
        for (const [name, enabled] of Object.entries(map ?? {})) {
            const item = (this as any)._findItemByName?.(name);
            if (item) item.disabled = !enabled;
        }
    },

    setItemEnabled(name: string, enabled: boolean): void {
        const item = (this as any)._findItemByName?.(name);
        if (item) item.disabled = !enabled;
    },

    setItemHidden(name: string, hidden: boolean): void {
        const item = (this as any)._findItemByName?.(name);
        if (item) item.hidden = hidden;
    },

    setItemCls(name: string, cls: string): void {
        const item = (this as any)._findItemByName?.(name);
        if (item && typeof item.addCls === 'function') item.addCls(cls);
    },

    setItemIconCls(name: string, iconCls: string): void {
        const item = (this as any)._findItemByName?.(name);
        if (item) item.icon = iconCls;
    },

    getSearchValue(): string {
        const searchItem = (this as any)._findItemByName?.('search');
        return searchItem?.value ?? '';
    },
};
