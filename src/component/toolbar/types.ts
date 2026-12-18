/**
 * Toolbar 共享类型定义
 *
 * 供 ToolbarComponent、工厂函数、Ability 共用，避免循环依赖。
 */

// ── 工厂函数 + 声明式 props 共用 ──

/**
 * 工具栏内置项配置（用于 pagination/crud 的子项配置）
 *
 * 用于：
 *   - 工厂函数的 config 参数：`true` 使用默认，对象则合并覆盖
 *   - ToolbarProps.pagination / crud 声明式字段
 */
export interface ToolbarItemConfig {
    /** 是否显示图标（默认 true） */
    showIcon?: boolean;
    /** 是否显示文字（默认 false） */
    showText?: boolean;
    /** 自定义显示文字 */
    text?: string;
    /** 排序位置 */
    order?: number;
    /** 自定义图标类 */
    iconCls?: string;
    /** 按钮变体：primary | default | warning */
    variant?: string;
    /** 自定义 CSS 类 */
    cls?: string;
    /** tooltip 提示文字 */
    hint?: string;
    [key: string]: any;
}

/**
 * 工具栏自定义项定义（用于 items 数组）
 */
export interface ToolbarItemDef {
    type?: new (...args: any[]) => any;
    name?: string;
    action?: string;
    order?: number;
    cls?: string;
    iconCls?: string;
    hint?: string;
    variant?: string;
    text?: string;
    showIcon?: boolean;
    showText?: boolean;
    [key: string]: any;
}

/** 内置项定义（工厂函数内部用） */
export interface BuiltinItemDef {
    name: string;
    type: new (...args: any[]) => any;
    order: number;
    iconCls: string;
    hint: string;
    variant: string;
}

// ── 状态能力共用 ──

/**
 * 工具栏整体状态（update() 参数）
 */
export interface ToolbarState {
    /** 当前页码 */
    page?: number;
    /** 总页数 */
    totalPages?: number;
    /** 总记录数 */
    totalRecords?: number;
    /** 每页条数 */
    pageSize?: number;
}

/**
 * 单个按钮状态（updateItemStates() 参数）
 */
export interface ToolbarItemState {
    enabled?: boolean;
    hidden?: boolean;
    cls?: string;
    iconCls?: string;
}

// ── Option 配置类型 ──

/**
 * 分页配置
 *
 * - `true` / `'full'`：显示全部分页项
 * - `'minimal'`：仅显示 prevPage, pageNum, pageTotal, nextPage
 * - `false`：不显示分页项
 * - 对象：逐项配置
 */
export type PaginationConfig = boolean | 'full' | 'minimal' | {
    firstPage?: boolean | ToolbarItemConfig;
    prevPage?: boolean | ToolbarItemConfig;
    pageNum?: boolean | ToolbarItemConfig;
    pageTotal?: boolean | ToolbarItemConfig;
    nextPage?: boolean | ToolbarItemConfig;
    lastPage?: boolean | ToolbarItemConfig;
    pageSize?: boolean | ToolbarItemConfig;
    totalRecords?: boolean | ToolbarItemConfig;
    defaultPageSize?: number;
    pageSizes?: number[];
};

/**
 * CRUD 配置
 *
 * - `true` / `'full'`：显示全部 CRUD 项
 * - `'minimal'`：仅显示 create, edit, delete, refresh
 * - `false`：不显示 CRUD 项
 * - 对象：逐项配置
 */
export type CrudConfig = boolean | 'full' | 'minimal' | {
    create?: boolean | ToolbarItemConfig;
    edit?: boolean | ToolbarItemConfig;
    delete?: boolean | ToolbarItemConfig;
    refresh?: boolean | ToolbarItemConfig;
    save?: boolean | ToolbarItemConfig;
    import?: boolean | ToolbarItemConfig;
    export?: boolean | ToolbarItemConfig;
};
