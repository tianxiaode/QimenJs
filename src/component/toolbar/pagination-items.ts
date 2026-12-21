/**
 * 分页按钮工厂 — 标准节点定义 + 工厂方法
 *
 * 纯数据/纯函数模块，无 this 依赖。
 * 使用时 `...createPaginationItems(config)` 展开到 toolbar 的 items 数组。
 */

import type { ToolbarItemConfig, BuiltinItemDef } from './types';
import { ButtonComponent } from '../button/ButtonComponent';
import { InputComponent } from '../form/InputComponent';
import { NumberInputComponent } from '../form/NumberInputComponent';
import { SelectComponent } from '../form/SelectComponent';
import { TextComponent } from '../text/TextComponent';

// ══════════════════════════════════════════════════════════════
// 分页按钮 name 集合（供事件路由判断用）
// ══════════════════════════════════════════════════════════════

/** 分页按钮名称集合 */
export const PAGINATION_ITEM_NAMES = new Set(['firstPage', 'prevPage', 'nextPage', 'lastPage']);

// ══════════════════════════════════════════════════════════════
// 内置定义（图标使用 QIcon 字体类）
// ══════════════════════════════════════════════════════════════

const PAGINATION_DEFS: Record<string, BuiltinItemDef> = {
    firstPage: {
        name: 'firstPage',
        type: ButtonComponent,
        order: 100,
        iconCls: 'q-icon-first-page',
        hint: '@toolbar.firstPage',
        variant: 'default',
    },
    prevPage: {
        name: 'prevPage',
        type: ButtonComponent,
        order: 110,
        iconCls: 'q-icon-chevron-left',
        hint: '@toolbar.prevPage',
        variant: 'default',
    },
    pageNum: {
        name: 'pageNum',
        type: NumberInputComponent,
        order: 120,
        iconCls: '',
        hint: '',
        variant: '',
    },
    pageTotal: {
        name: 'pageTotal',
        type: TextComponent,
        order: 130,
        iconCls: '',
        hint: '',
        variant: '',
    },
    nextPage: {
        name: 'nextPage',
        type: ButtonComponent,
        order: 140,
        iconCls: 'q-icon-chevron-right',
        hint: '@toolbar.nextPage',
        variant: 'default',
    },
    lastPage: {
        name: 'lastPage',
        type: ButtonComponent,
        order: 150,
        iconCls: 'q-icon-last-page',
        hint: '@toolbar.lastPage',
        variant: 'default',
    },
    pageSize: {
        name: 'pageSize',
        type: SelectComponent,
        order: 160,
        iconCls: '',
        hint: '',
        variant: '',
    },
    totalRecords: {
        name: 'totalRecords',
        type: TextComponent,
        order: 170,
        iconCls: '',
        hint: '',
        variant: '',
    },
    search: {
        name: 'search',
        type: InputComponent,
        order: 180,
        iconCls: 'q-icon-search',
        hint: '',
        variant: '',
    },
};

/** Pagination minimal 预设（仅 prevPage, pageNum, pageTotal, nextPage） */
const PAGINATION_MINIMAL = new Set(['prevPage', 'pageNum', 'pageTotal', 'nextPage']);

// ══════════════════════════════════════════════════════════════
// 选项
// ══════════════════════════════════════════════════════════════

/** 分页项配置选项 */
export interface PaginationItemsOptions {
    /** 默认每页条数（pageSize 下拉用），默认 10 */
    defaultPageSize?: number;
    /** 可选每页条数列表，默认 [10, 20, 50, 100] */
    pageSizes?: number[];
}

// ══════════════════════════════════════════════════════════════
// 工厂方法
// ══════════════════════════════════════════════════════════════

/**
 * 创建分页按钮 items 数组
 *
 * @param config - 按钮名 → true（默认）/ false（跳过）/ 对象（覆盖）
 * @param options - pageSize 下拉的默认值和选项列表
 * @returns item 数据数组，可直接展开到 toolbar items
 */
export function createPaginationItems(
    config?: Record<string, boolean | ToolbarItemConfig>,
    options?: PaginationItemsOptions
): Record<string, any>[] {
    const items: Record<string, any>[] = [];

    // 无 config 时返回全部默认项（search 需显式启用）
    const defaultKeys = Object.keys(PAGINATION_DEFS).filter(k => k !== 'search');
    const entries = config ?? Object.fromEntries(defaultKeys.map(k => [k, true]));

    const defaultPageSize = options?.defaultPageSize ?? 10;
    const pageSizes = options?.pageSizes ?? [10, 20, 50, 100];

    for (const [key, val] of Object.entries(entries)) {
        if (val === false) continue;

        const def = PAGINATION_DEFS[key];
        if (!def) continue;

        const override = val === true ? {} : (val as ToolbarItemConfig);
        items.push(buildPaginationItem(def, override, { defaultPageSize, pageSizes }));
    }

    return items;
}

/**
 * 从预设生成 pagination config
 */
export function resolvePaginationConfig(
    config: boolean | 'full' | 'minimal' | Record<string, boolean | ToolbarItemConfig>
): Record<string, boolean | ToolbarItemConfig> | undefined {
    if (config === true || config === 'full') {
        return undefined; // undefined → createPaginationItems 返回全部默认
    }
    if (config === 'minimal') {
        const result: Record<string, boolean> = {};
        for (const key of Object.keys(PAGINATION_DEFS)) {
            result[key] = PAGINATION_MINIMAL.has(key);
        }
        return result;
    }
    return config as Record<string, boolean | ToolbarItemConfig>;
}

// ══════════════════════════════════════════════════════════════
// 内部构建逻辑
// ══════════════════════════════════════════════════════════════

function buildPaginationItem(
    def: BuiltinItemDef,
    override: ToolbarItemConfig,
    opts: { defaultPageSize: number; pageSizes: number[] }
): Record<string, any> {
    const name = override.name ?? def.name;
    const order = override.order ?? def.order;
    const iconCls = override.iconCls ?? def.iconCls;
    const hint = override.hint ?? def.hint;
    const variant = override.variant ?? def.variant;
    const showIcon = override.showIcon ?? true;

    if (def.type === ButtonComponent) {
        const variantCls = variant && variant !== 'default' ? ` q-button--color-${variant}` : '';
        return {
            type: ButtonComponent,
            name,
            action: name,
            iconCls: showIcon ? iconCls : '',
            hint,
            cls: `q-toolbar__btn q-toolbar__btn--${name}${variantCls}${override.cls ? ' ' + override.cls : ''}`,
            order,
        };
    }

    if (name === 'pageNum') {
        return {
            type: NumberInputComponent,
            name: 'pageNum',
            action: 'pageNumChange',
            value: 1,
            min: 1,
            controls: false,
            cls: 'q-toolbar__input q-toolbar__input--page-num',
            order,
        };
    }

    if (name === 'pageSize') {
        return {
            type: SelectComponent,
            name: 'pageSize',
            action: 'pageSizeChange',
            value: opts.defaultPageSize,
            options: opts.pageSizes.map(s => ({ label: String(s), value: s })),
            cls: 'q-toolbar__select q-toolbar__select--page-size',
            order,
        };
    }

    if (name === 'pageTotal') {
        return {
            type: TextComponent,
            name: 'pageTotal',
            text: '1/0',
            cls: 'q-toolbar__text q-toolbar__text--page-total',
            order,
        };
    }

    if (name === 'totalRecords') {
        return {
            type: TextComponent,
            name: 'totalRecords',
            text: '共 0 条',
            cls: 'q-toolbar__text q-toolbar__text--total-records',
            order,
        };
    }

    if (name === 'search') {
        return {
            type: InputComponent,
            name: 'search',
            action: 'searchChange',
            placeholder: '搜索',
            iconCls: 'q-icon-search',
            cls: 'q-toolbar__input q-toolbar__input--search',
            order,
        };
    }

    return { type: def.type, name, hint, order, ...override };
}
