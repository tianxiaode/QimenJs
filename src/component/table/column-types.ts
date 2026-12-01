/**
 * ColumnDef 类型定义 — 表格列定义的完整类型系统
 *
 * 本文件是 ColumnDef 相关所有类型的唯一定义源。
 *
 * ══════════════════════════════════════════════════════════════
 * 核心设计原则
 * ══════════════════════════════════════════════════════════════
 *
 * 1. 列定义 → 行模板编译（一次编译，多行复用）
 *    ColumnDef[] → ColumnCompiler.compile() → rowTpl + headerConfigs + columnMetas
 *    编译只发生一次，之后每行 cloneNode + update(data) 填数据。
 *
 * 2. 全组件化：cellType 决定单元格组件类型
 *    所有单元格都是组件，统一 update() 接口。
 *    row.update(data) → 遍历 cells → cell.update(cellData)，零分支。
 *
 *    text     → TextCellComponent      （纯文本展示 + format）
 *    tree     → TreeCellComponent      （缩进 + 展开/折叠 + 文本）
 *    checkbox → CheckboxCellComponent   （复选框）
 *    action   → ActionCellComponent     （操作按钮组）
 *
 * 3. 编译时 vs 运行时
 *    align   → 编译时写入 cell initConfig（cell 内部 _applyState 应用）
 *    format  → 编译时写入 cell initConfig（TextCell.update() 内应用）
 *    indent  → TreeCell.update() 内部通过 indentStyle() 设置
 *
 * 4. 统一 update 链路
 *    table.setItems(rows) → row.update(rowData) → cell.update(cellData)
 *    每一层只关心自己的数据，不关心子层内部实现。
 *
 * ══════════════════════════════════════════════════════════════
 * 列定义 → 行模板编译示例
 * ══════════════════════════════════════════════════════════════
 *
 * @example
 * ```ts
 * const columns: ColumnDef[] = [
 *     { name: 'check',  cellType: 'checkbox', width: 40, align: 'center' },
 *     { name: 'dept',   cellType: 'tree',     field: 'name', title: '部门' },
 *     { name: 'count',  field: 'employeeCount', title: '人数', align: 'right', format: 'number' },
 *     { name: 'action', cellType: 'action',   width: 120, align: 'center' },
 * ];
 *
 * const result = ColumnCompiler.compile(columns);
 * // result.rowTpl → body 行的 TplNode（传给 RowComponent 动态创建 cell）
 * // result.headerCellConfigs → 表头单元格数据（传给 HeaderRow 的 setItems）
 * // result.columnMetas → 运行时列元数据（row.update() 消费）
 * ```
 *
 * ══════════════════════════════════════════════════════════════
 * row.update() 统一链路
 * ══════════════════════════════════════════════════════════════
 *
 * row.update() 不关心 cell 内部实现，统一调用 cell.update()：
 *
 *   row.update(rowData) {
 *       for (const meta of this._columnMetas) {
 *           const cell = this.nodeMap[meta.name].component;
 *           cell.update(this._getCellData(meta, rowData));
 *       }
 *   }
 *
 * 各 CellComponent 的 update 接口：
 *   TextCell.update({ value, format })       → 格式化 + 设置文本
 *   TreeCell.update({ value, depth, leaf })   → 缩进 + 图标 + 文本
 *   CheckboxCell.update({ checked, disabled })→ 设置选中状态
 *   ActionCell.update({ actions })            → 更新按钮组
 *
 * ══════════════════════════════════════════════════════════════
 * cellType → TplNode 映射
 * ══════════════════════════════════════════════════════════════
 *
 * ColumnCompiler 为每个列生成 type 节点（组件），不是 tag 节点（HTML）：
 *
 * | cellType  | 生成的 TplNode                                              |
 * |-----------|-------------------------------------------------------------|
 * | text      | { type:'TextCell', name:'{name}', initConfig:{...} }       |
 * | tree      | { type:'TreeCell', name:'{name}', initConfig:{...} }       |
 * | checkbox  | { type:'CheckboxCell', name:'{name}', initConfig:{...} }   |
 * | action    | { type:'ActionCell', name:'{name}', initConfig:{...} }     |
 * | cellTpl   | 用户提供的 TplNode（直接使用，忽略 cellType）               |
 *
 * initConfig 传入编译时已知的静态配置（align、format、width 等），
 * 运行时 update() 传入动态数据（value、depth、checked 等）。
 *
 * ══════════════════════════════════════════════════════════════
 * nodeMap 命名约定
 * ══════════════════════════════════════════════════════════════
 *
 * 列的 name 即为 nodeMap key，直接访问 cell 组件实例：
 *
 *   this.nodeMap.{name}         → CellComponent 实例（通过 .component 访问）
 *   this.nodeMap.{name}.component.update(data)  → 统一更新
 *
 * CellComponent 内部的子节点命名由各 CellComponent 自行定义，
 * row 层不直接访问 cell 内部子节点，只通过 update() 接口通信。
 *
 * ══════════════════════════════════════════════════════════════
 * CSS 变量约定
 * ══════════════════════════════════════════════════════════════
 *
 * 列宽通过 CSS 变量同步 header 和 body：
 *   --q-table-col-{name}-width: 200px
 *
 * 表头单元格和 body 单元格都引用此变量，
 * resize 时只需更新 table root 上的变量值即可全局同步。
 */

import type { TplDecl } from '../../component-core/types/tpl';

// ══════════════════════════════════════════════════════════════
// 单元格类型
// ══════════════════════════════════════════════════════════════

/**
 * 单元格类型 — 决定 CellComponent 类型和 update() 接口
 *
 * 所有 cellType 都映射到组件，统一 update() 接口。
 * row.update() 不需要分支，直接遍历 cell.update()。
 *
 * - text:     纯文本展示 + format 支持。默认类型。
 * - tree:     树形缩进展示，含展开/折叠图标 + 缩进。
 *             缩进在 TreeCell.update() 内通过 indentStyle() 设置。
 * - checkbox: 复选框，选中/禁用状态。
 * - radio:    单选框，选中/禁用状态。
 * - action:   操作按钮组，使用 ButtonGroupComponent。
 * - rownumber: 行号，自动显示行序号（从1开始），列宽自动适配位数。
 */
export type CellType = 'text' | 'tree' | 'checkbox' | 'radio' | 'action' | 'rownumber' | 'expand';

// ══════════════════════════════════════════════════════════════
// 行选择模式
// ══════════════════════════════════════════════════════════════

/**
 * 行选择模式 — TableComponent 的 selectable 配置
 *
 * - none:     不启用行选择（默认）
 * - single:   单选，点击行替换选中（radio 列语义）
 * - multiple: 多选，点击行切换选中（checkbox 列语义，表头显示全选）
 *
 * 选择状态由 SelectionAbility 管理（数据维度，key → data），
 * 可通过 table.getSelectedKeys() / getSelectedData() 查询，
 * selectionChange 事件对外通知。
 */
export type TableSelectMode = 'none' | 'single' | 'multiple';

// ══════════════════════════════════════════════════════════════
// 编辑类型
// ══════════════════════════════════════════════════════════════

/**
 * 编辑类型 — 决定 EditOverlay 中的编辑器组件
 *
 * | editType  | 编辑器                | 说明               |
 * |-----------|-----------------------|--------------------|
 * | text      | input[type=text]      | 默认，纯文本       |
 * | number    | input[type=number]    | 数字输入           |
 * | date      | input[type=date]      | 日期选择（v1原生） |
 * | select    | SelectComponent       | 下拉选择，需定义   |
 * | custom    | 指定 editComponent    | 自定义编辑器组件   |
 */
export type EditType = 'text' | 'number' | 'date' | 'select' | 'custom';

export interface EditRule {
    required?: boolean;
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    message?: string;
}

// ══════════════════════════════════════════════════════════════
// 聚合类型
// ══════════════════════════════════════════════════════════════

/**
 * 聚合类型 — 分组统计行和整表统计行的聚合函数
 *
 * | aggregator | 说明           | 适用数据类型       |
 * |------------|---------------|-------------------|
 * | sum        | 求和           | number            |
 * | count      | 计数           | any               |
 * | avg        | 平均值         | number            |
 * | min        | 最小值         | number / date     |
 * | max        | 最大值         | number / date     |
 * | label      | 显示分组标签    | text（分组首列）   |
 */
export type AggregatorType = 'sum' | 'count' | 'avg' | 'min' | 'max' | 'label';

// ══════════════════════════════════════════════════════════════
// 列统计配置
// ══════════════════════════════════════════════════════════════

/**
 * 列统计配置 — 设置后 TableComponent 自动生成统计行
 *
 * - aggregator: 聚合方式（计算），统计行中该列显示计算结果
 * - label: 显示文字（如 "合计"），统计行中该列显示固定文字
 *
 * 两者可同时设置：label 作为该列在统计行中的固定显示文字，
 * aggregator 用于其他列的计算。
 *
 * @example
 * ```ts
 * // 第一列显示 "合计"，其他列求和
 * { name: 'product', summary: { label: '合计' } }
 * { name: 'q1', summary: { aggregator: 'sum' } }
 * ```
 */
export interface ColumnSummary {
    /** 聚合方式：sum/avg/count/min/max — 统计行中该列显示计算结果 */
    aggregator?: AggregatorType;
    /** 显示文字（如 "合计"）— 统计行中该列显示固定文字 */
    label?: string;
}

// ══════════════════════════════════════════════════════════════
// 对齐方式
// ══════════════════════════════════════════════════════════════

/**
 * 列对齐方式 — 编译时写入 cell initConfig
 *
 * - left:   左对齐（默认），适用于文本、树形列
 * - center: 居中对齐，适用于复选框、操作列、ID 列
 * - right:  右对齐，适用于数字、金额、百分比列
 */
export type ColumnAlign = 'left' | 'center' | 'right';

// ══════════════════════════════════════════════════════════════
// 排序方向
// ══════════════════════════════════════════════════════════════

/**
 * 排序方向 — 表头排序状态
 */
export type SortDirection = 'asc' | 'desc';

// ══════════════════════════════════════════════════════════════
// 格式化
// ══════════════════════════════════════════════════════════════

/**
 * 格式化预设名 — 简写，映射到 FormatOptions 默认配置
 *
 * | 预设名    | 等价 FormatOptions                    | 示例              |
 * |-----------|---------------------------------------|-------------------|
 * | number    | { type: 'number' }                    | 12,345.67         |
 * | integer   | { type: 'number', decimalDigits: 0 }  | 12,346            |
 * | currency  | { type: 'currency' }                  | ¥12,345.67        |
 * | percent   | { type: 'percent' }                   | 85.5%             |
 * | date      | { type: 'date', style: 'short' }      | 2025-01-15        |
 */
export type FormatPreset = 'number' | 'integer' | 'currency' | 'percent' | 'date';

/**
 * 日期/时间格式 style — 映射到 i18n locale 配置中的 pattern
 *
 * | style   | zh-CN date      | en-US date      | zh-CN time  | en-US time  |
 * |---------|-----------------|-----------------|-------------|-------------|
 * | short   | yyyy/M/d        | M/d/yyyy        | H:mm        | h:mm a      |
 * | medium  | yyyy年M月d日     | MMM d, yyyy     | H:mm:ss     | h:mm:ss a   |
 * | long    | yyyy年M月d日     | MMMM d, yyyy    | H:mm:ss z   | h:mm:ss a z |
 * | full    | yyyy年M月d日EEEE | EEEE, MMMM d, yyyy | -        | -           |
 */
export type DateTimeStyle = 'short' | 'medium' | 'long' | 'full';

/**
 * 日期格式化选项
 *
 * - pattern 优先于 style：pattern 是显式格式字符串（不依赖 locale），style 映射到 i18n locale 配置
 * - pattern 使用 utils/date/format.ts 的占位符（yyyy/MM/dd/HH/mm/ss 等）
 * - style 映射到 i18n.formatDate()，输出随 locale 切换变化
 *
 * @example
 * format: { type: 'date', style: 'medium' }     // locale 感知：中文 → 2025年1月15日
 * format: { type: 'date', pattern: 'yyyy-MM-dd' } // 固定格式：始终 2025-01-15
 */
export interface DateFormatOptions {
    type: 'date';
    style?: DateTimeStyle;
    pattern?: string;
}

/**
 * 时间格式化选项
 *
 * @example
 * format: { type: 'time' }                        // locale 感知默认：H:mm
 * format: { type: 'time', style: 'medium' }       // locale 感知：H:mm:ss
 * format: { type: 'time', pattern: 'HH:mm:ss' }   // 固定格式
 */
export interface TimeFormatOptions {
    type: 'time';
    style?: DateTimeStyle;
    pattern?: string;
}

/**
 * 日期时间格式化选项 — 同时显示日期和时间
 *
 * @example
 * format: { type: 'datetime', style: 'medium' }           // locale 感知
 * format: { type: 'datetime', pattern: 'yyyy-MM-dd HH:mm' } // 固定格式
 */
export interface DateTimeFormatOptions {
    type: 'datetime';
    style?: DateTimeStyle;
    pattern?: string;
}

/**
 * 数字格式化选项
 *
 * - pattern 优先于 decimalDigits：pattern 使用 utils/number/format.ts 的格式字符串（0/#/./,/%）
 * - 无 pattern 时使用 i18n.formatNumber()，输出随 locale 切换变化（千分位/小数点分隔符）
 *
 * @example
 * format: { type: 'number', decimalDigits: 2 }       // locale 感知：12,345.67
 * format: { type: 'number', pattern: '#,##0.00' }     // 固定格式：12,345.67
 * format: { type: 'number', pattern: '0.000' }        // 固定格式：12345.670
 */
export interface NumberFormatOptions {
    type: 'number';
    decimalDigits?: number;
    pattern?: string;
}

/**
 * 货币格式化选项
 *
 * - pattern 优先：使用 utils.formatNumber(value, pattern) + 手动添加符号
 * - 无 pattern 时使用 i18n.formatCurrency()，符号/位置/小数位数从 locale 配置取默认值
 *
 * @example
 * format: { type: 'currency' }                              // locale 感知：¥12,345.67
 * format: { type: 'currency', symbol: '$', decimalDigits: 0 } // $12,346
 * format: { type: 'currency', pattern: '#,##0.00', symbol: '€', position: 'suffix' } // 12,345.67€
 */
export interface CurrencyFormatOptions {
    type: 'currency';
    symbol?: string;
    position?: 'prefix' | 'suffix';
    decimalDigits?: number;
    pattern?: string;
}

/**
 * 百分比格式化选项
 *
 * @example
 * format: { type: 'percent' }                       // 85.5%
 * format: { type: 'percent', decimalDigits: 2 }     // 85.50%
 * format: { type: 'percent', pattern: '0.00%' }     // 85.50%
 */
export interface PercentFormatOptions {
    type: 'percent';
    decimalDigits?: number;
    pattern?: string;
}

/**
 * 格式化选项联合类型
 */
export type FormatOptions =
    | DateFormatOptions
    | TimeFormatOptions
    | DateTimeFormatOptions
    | NumberFormatOptions
    | CurrencyFormatOptions
    | PercentFormatOptions;

/**
 * 列格式化 — 预设名、格式化选项对象或自定义函数
 *
 * 编译时写入 cell initConfig，运行时由 TextCell.update() 内应用。
 *
 * @example
 * ```ts
 * // 预设名（简写）
 * format: 'number'
 * format: 'date'
 *
 * // 格式化选项（详细控制）
 * format: { type: 'date', style: 'medium' }
 * format: { type: 'datetime', pattern: 'yyyy-MM-dd HH:mm' }
 * format: { type: 'number', pattern: '#,##0.00' }
 * format: { type: 'currency', symbol: '$' }
 * format: { type: 'percent', decimalDigits: 1 }
 *
 * // 自定义函数
 * format: (v) => v ? '是' : '否'
 * format: (v, row) => `${row.lastName}${row.firstName}`
 * ```
 */
export type ColumnFormat = FormatPreset | FormatOptions | ((value: any, row: any) => string);

// ══════════════════════════════════════════════════════════════
// 固定列
// ══════════════════════════════════════════════════════════════

/**
 * 固定列位置 — 列固定在表格左侧或右侧
 *
 * 固定列通过 position: sticky + z-index 实现，
 * 不参与水平滚动。v1 仅支持首列左侧固定和末列右侧固定。
 */
export type ColumnFixed = 'left' | 'right';

// ══════════════════════════════════════════════════════════════
// Cell update 数据接口
// ══════════════════════════════════════════════════════════════

/**
 * TextCell update 数据
 *
 * @example
 * ```ts
 * cell.update({ value: '张三' });
 * cell.update({ value: 12345.67, format: 'currency' });
 * ```
 */
export interface TextCellData {
    /** 显示值（已格式化或原始值） */
    value: any;
}

/**
 * TreeCell update 数据
 *
 * @example
 * ```ts
 * cell.update({ value: '技术部', depth: 2, leaf: false, expanded: true });
 * ```
 */
export interface TreeCellData {
    /** 显示值 */
    value: any;
    /** 树深度（用于计算缩进） */
    depth: number;
    /** 是否叶节点（叶节点不显示展开图标） */
    leaf: boolean;
    /** 是否已展开 */
    expanded?: boolean;
}

/**
 * CheckboxCell update 数据
 *
 * @example
 * ```ts
 * cell.update({ checked: true, disabled: false });
 * ```
 */
export interface CheckboxCellData {
    /** 是否选中 */
    checked: boolean;
    /** 是否禁用 */
    disabled?: boolean;
}

/**
 * RadioCell update 数据
 *
 * @example
 * ```ts
 * cell.update({ checked: true, disabled: false });
 * ```
 */
export interface RadioCellData {
    /** 是否选中 */
    checked: boolean;
    /** 是否禁用 */
    disabled?: boolean;
}

/**
 * ActionCell update 数据
 *
 * @example
 * ```ts
 * cell.update({ actions: [
 *     { type: 'Button', text: '编辑', events: { click: 'onEdit' } },
 *     { type: 'Button', text: '删除', events: { click: 'onDelete' } },
 * ] });
 * ```
 */
export interface ActionCellData {
    /** 操作按钮配置数组，传给 ButtonGroupComponent.setItems() */
    actions: Record<string, any>[];
}

/**
 * RowNumberCell update 数据
 *
 * @example
 * ```ts
 * cell.update({ value: 1 });
 * ```
 */
export interface RowNumberCellData {
    /** 行号（从1开始） */
    value: number;
}

/**
 * ExpandCell update 数据
 *
 * @example
 * ```ts
 * cell.update({ expanded: false });
 * ```
 */
export interface ExpandCellData {
    /** 是否已展开 */
    expanded: boolean;
}

/**
 * 单元格 update 数据 — 按 cellType 区分
 */
export type CellData = TextCellData | TreeCellData | CheckboxCellData | RadioCellData | ActionCellData | RowNumberCellData | ExpandCellData;

// ══════════════════════════════════════════════════════════════
// 自定义菜单项
// ══════════════════════════════════════════════════════════════

/**
 * 自定义菜单项 — 通过 ColumnDef.menuItems 传入，追加到表头弹出菜单
 *
 * 与内置菜单项合并后按 order 排序。
 * 内置项默认 order：sortAsc=10, sortDesc=20, groupBy=30, hideColumn=40。
 */
export interface ColumnMenuItem {
    /** 菜单项文本（支持 i18n key） */
    text: string;
    /** 动作标识，通过 menuSelect 事件传出 */
    action: string;
    /** 排序权重，默认 50（排在内置项之后） */
    order?: number;
}

// ══════════════════════════════════════════════════════════════
// 列定义
// ══════════════════════════════════════════════════════════════

/**
 * 列定义 — 描述表格列的结构和行为
 *
 * ColumnDef 是列的声明式定义，编译时产出行模板和列元数据，
 * 运行时由行组件的 update() 方法消费列元数据格式化单元格。
 *
 * @example
 * ```ts
 * // 基础文本列
 * { name: 'name', field: 'name', title: '姓名' }
 *
 * // 数字列（右对齐 + 格式化）
 * { name: 'salary', field: 'salary', title: '薪资', align: 'right', format: 'currency' }
 *
 * // 树形列（首列，带缩进和展开/折叠）
 * { name: 'dept', cellType: 'tree', field: 'name', title: '部门', width: 240 }
 *
 * // 复选框列
 * { name: 'check', cellType: 'checkbox', width: 40, align: 'center' }
 *
 * // 操作列
 * { name: 'action', cellType: 'action', width: 120, align: 'center' }
 *
 * // 自定义单元格组件
 * { name: 'status', title: '状态', cellTpl: {
 *     type: 'StatusCell', name: 'status', initConfig: { align: 'center' }
 * }}
 * ```
 */
export interface ColumnDef {
    // ─── identity: 列标识 ───

    /**
     * 列名 — 唯一标识
     *
     * 用途：
     * - nodeMap key（如 name='dept' → nodeMap.dept.component.update()）
     * - CSS 变量名（如 --q-table-col-dept-width）
     * - 数据字段 fallback（未指定 field 时，用 name 取值）
     */
    name: string;

    /**
     * 数据字段路径 — 从行数据中取值的路径
     *
     * 支持点号嵌套访问（如 'address.city'）。
     * 未指定时 fallback 到 name。
     */
    field?: string;

    /**
     * 表头文本 — 支持直接文本或 i18n key
     *
     * 编译时写入 headerCell 的 title 节点。
     * i18n key 在运行时通过 i18n 系统翻译。
     */
    title?: string;

    /**
     * 表头 i18n key — 配置后列标题走 `@{i18nScope}.{displayKey}` 自动翻译
     *
     * 配合 Table 的 i18nScope 统一 scope 前缀；displayKey 存在时优先于 title。
     * 语言切换时表头文本自动刷新（title 节点 setNodeText 注册的 i18n 依赖）。
     */
    displayKey?: string;

    // ─── style: 列样式 ───

    /**
     * 列宽 — 数字自动加 px，字符串直接使用
     *
     * @example
     * width: 200       → '200px'
     * width: '1fr'     → '1fr'
     * width: 'auto'    → 'auto'
     *
     * 编译时写入 CSS 变量 --q-table-col-{name}-width。
     */
    width?: string | number;

    /**
     * 弹性填充 — 列自动填满表格剩余宽度
     *
     * flex: 1  → 该列 flex-grow:1，填满剩余空间
     * flex: 2  → 该列 flex-grow:2，比 flex:1 列多占一倍剩余空间
     *
     * 多列可同时设置 flex，按比例分配剩余宽度。
     * 设置 flex 后 width 作为 flex-basis（初始尺寸），不设则 flex-basis 为 0。
     *
     * @example
     * { name: 'email', field: 'email', title: '邮箱', flex: 1 }  // 填满剩余
     * { name: 'name', field: 'name', title: '姓名', width: 120 },
     * { name: 'email', field: 'email', title: '邮箱', flex: 1 }  // 填满剩余
     */
    flex?: number;

    /**
     * 最小列宽 — 限制 resize 的下界
     */
    minWidth?: number;

    /**
     * 最大列宽 — 限制 resize 的上界
     */
    maxWidth?: number;

    /**
     * 文本对齐 — 编译时写入 cell initConfig
     *
     * 默认 'left'。不同 cellType 的推荐默认值：
     * - text / tree: left
     * - checkbox / action: center
     * - 数字列（format: number/currency/percent）: right
     */
    align?: ColumnAlign;

    // ─── cell: 单元格 ───

    /**
     * 单元格类型 — 决定 CellComponent 类型和 update() 接口
     *
     * 默认 'text'。所有 cellType 都映射到组件，统一 update() 接口：
     *
     * | cellType  | 组件类型              | update 接口                      |
     * |-----------|-----------------------|----------------------------------|
     * | text      | TextCellComponent     | update({ value, format? })       |
     * | tree      | TreeCellComponent     | update({ value, depth, leaf })   |
     * | checkbox  | CheckboxCellComponent | update({ checked, disabled? })   |
     * | action    | ActionCellComponent   | update({ actions })              |
     *
     * ColumnCompiler 生成的 TplNode：
     *   { type: '{CellType}Cell', name: '{name}', initConfig: { align, format, ... } }
     */
    cellType?: CellType;

    /**
     * 格式化 — 预设名或自定义函数
     *
     * 编译时写入 cell initConfig，运行时由 TextCell.update() 内应用。
     * 预设名映射到 i18n 格式化方法（formatNumber/formatCurrency/formatDate）。
     *
     * @example
     * format: 'number'                          // 预设：数字格式化
     * format: 'currency'                        // 预设：货币格式化
     * format: (v) => v ? '✓' : '—'             // 自定义：布尔值映射
     * format: (v) => new Date(v).toLocaleDateString() // 自定义：日期
     */
    format?: ColumnFormat;

    /**
     * 枚举值映射 — 将单元格原始值映射为显示文本（支持 i18n）
     *
     * 运行时由 TextCell 优先查 enumMap，命中则用映射值（带 `@` 前缀走 i18n 自动翻译+语言切换刷新），
     * 未命中再走 format，最终 fallback 到原始值。
     *
     * @example
     * ```ts
     * { name: 'status', field: 'status', title: '状态',
     *   enumMap: {
     *     'active': '@employee.status.active',
     *     'inactive': '@employee.status.inactive',
     *   }
     * }
     * ```
     */
    enumMap?: Record<string, string>;

    /**
     * 自定义单元格模板 — 完全替换 cellType 默认生成的节点
     *
     * 提供时忽略 cellType，直接使用此 TplNode 作为单元格节点。
     * 自定义 CellComponent 必须实现 update(cellData) 接口，
     * 确保 row.update() 可以统一调用。
     *
     * @example
     * ```ts
     * cellTpl: {
     *     type: 'StatusCell', name: 'status', initConfig: { align: 'center' }
     * }
     * ```
     */
    cellTpl?: TplDecl;

    /**
     * 自定义表头单元格模板 — 完全替换默认生成的表头节点
     *
     * 提供时忽略默认的 title + sortIcon + resizeHandle 结构，
     * 直接使用此 TplNode 作为表头单元格节点。
     */
    headerTpl?: TplDecl;

    // ─── state: 列状态 ───

    /**
     * 是否可排序 — 默认 false
     *
     * 为 true 时表头单元格显示排序图标，点击切换 asc/desc。
     */
    sortable?: boolean;

    /**
     * 是否可调整列宽 — 默认 true
     *
     * 为 true 时表头单元格右侧显示 resize 手柄，
     * 拖拽时更新 --q-table-col-{name}-width CSS 变量。
     */
    resizable?: boolean;

    /**
     * 是否可拖拽改变列位置 — 默认 false
     *
     * 为 true 时表头单元格可拖拽到其他列位置，释放后列顺序交换。
     */
    draggable?: boolean;

    /**
     * 是否可分组 — 默认 false
     *
     * 为 true 时表头单元格菜单自动添加 "Group by this field" 项，
     * 点击后 emit groupBy 事件。
     */
    groupable?: boolean;

    /**
     * 自定义菜单项 — 追加到表头单元格弹出菜单中
     *
     * 与内置菜单项（sortAsc/sortDesc/groupBy/hideColumn）合并后按 order 排序。
     * 内置项默认 order：sortAsc=10, sortDesc=20, groupBy=30, hideColumn=40。
     *
     * @example
     * ```ts
     * menuItems: [
     *     { text: '导出此列', action: 'exportCol', order: 25 },
     *     { text: '冻结此列', action: 'freezeCol', order: 35 },
     * ]
     * ```
     */
    menuItems?: ColumnMenuItem[];

    /**
     * 是否禁用表头弹出菜单 — 默认 false
     *
     * 为 true 时该列表头不显示菜单入口（排序/分组/隐藏列等菜单）。
     * 选择列（selection: true）自动禁用菜单，无需显式设置。
     */
    menuDisabled?: boolean;

    /**
     * 初始隐藏状态 — 默认 false（可见）
     *
     * 隐藏的列不参与行模板编译，不占 DOM。
     * 运行时通过 table.showColumn(name) / table.hideColumn(name) 切换。
     */
    hidden?: boolean;

    /**
     * 是否选择列 — 配合 cellType: 'checkbox' / 'radio' 使用，默认 false
     *
     * 为 true 时该列作为表格选择列：
     * - 点击该列单元格切换行选中状态（由 Table 的 SelectionAbility 驱动）
     * - cell 进入受控模式（不自行切换 checked，状态由行选中状态同步）
     * - multiple 模式下表头显示全选 checkbox
     *
     * 未标记 selection 的 checkbox 列保持纯数据展示行为
     * （checked 从数据字段读取，点击自行切换）。
     */
    selection?: boolean;

    /**
     * 固定列位置 — 列固定在表格左侧或右侧
     *
     * 固定列通过 position: sticky 实现，不参与水平滚动。
     */
    fixed?: ColumnFixed;

    // ─── edit: 内联编辑 ───

    /**
     * 是否可编辑 — 默认 false
     *
     * 为 true 时，双击/点击单元格可进入内联编辑模式，
     * EditOverlay 浮动层显示对应编辑器。
     */
    editable?: boolean;

    /**
     * 编辑类型 — 决定 EditOverlay 中的编辑器组件，默认 'text'
     *
     * 仅在 editable: true 时生效。
     */
    editType?: EditType;

    /**
     * 自定义编辑器组件类型 — editType 为 'custom' 时必填
     *
     * 指向已注册的组件类型名，EditOverlayComponent 创建编辑器时嵌入该组件。
     */
    editComponent?: string;

    /**
     * 编辑器组件选项 — 传递给框架 form field 组件的配置
     *
     * editType 为 'select' 时可传 { options: [{ label, value }] }；
     * editType 为 'number' 时可传 { min, max, step, precision }；
     * editType 为 'date' 时可传 { showSeconds }；
     * editType 为 'custom' 时透传给自定义组件。
     */
    editOptions?: Record<string, any>;

    // ─── summary: 统计聚合 ───

    /**
     * 分组统计聚合函数 — 分组统计行中该列的聚合方式
     *
     * 未指定时该列在分组统计行中显示为空。
     * 'label' 用于分组首列，显示分组标签文本。
     */
    groupAggregator?: AggregatorType;

    /**
     * 整表统计配置 — 设置后 TableComponent 自动生成统计行
     *
     * 与 groupAggregator 不同，summary 支持同时指定 aggregator（计算）
     * 和 label（显示文字），且由 TableComponent 自动管理统计行生命周期。
     *
     * @example
     * ```ts
     * { name: 'product', summary: { label: '合计' } }
     * { name: 'salary', summary: { aggregator: 'sum' } }
     * ```
     */
    summary?: ColumnSummary;
}

// ══════════════════════════════════════════════════════════════
// 编译产物：列元数据（运行时）
// ══════════════════════════════════════════════════════════════

/**
 * 列元数据 — 编译时从 ColumnDef 提取，运行时由各引擎消费
 *
 * ColumnMetaManager 管理此数据，提供按需查询。
 * row.update() 遍历 columnMetas，为每个 cell 构造 CellData 并调用 cell.update()。
 * ColumnMetaManager 按需筛选（editable / groupAggregator / tableAggregator）。
 */
export interface ColumnMeta {
    /** 列名 — 唯一标识，也是 nodeMap key */
    name: string;

    /** 数据字段路径（已解析，未指定 field 时 fallback 到 name） */
    field: string;

    /** 表头文本 */
    title?: string;

    /** 单元格类型（默认 'text'） */
    cellType: CellType;

    /** 格式化（预设名或自定义函数），TextCell.update() 内使用 */
    format?: ColumnFormat;

    /** 枚举值映射，TextCell.update() 内优先查 enumMap */
    enumMap?: Record<string, string>;

    /** 文本对齐（已解析的最终值，考虑 cellType 默认值） */
    align: ColumnAlign;

    /** 解析后的列宽字符串 */
    width?: string;

    /** 弹性填充比例（flex-grow），0 表示不填充 */
    flex?: number;

    /** 最小列宽 */
    minWidth?: number;

    /** 最大列宽 */
    maxWidth?: number;

    /** 是否隐藏 */
    hidden: boolean;

    /** 是否选择列（配合 cellType: 'checkbox' / 'radio'） */
    selection?: boolean;

    /** 固定列位置 */
    fixed?: ColumnFixed;

    /** 是否可排序 */
    sortable: boolean;

    /** 是否可调整列宽 */
    resizable: boolean;

    /** 是否可拖拽改变列位置 */
    draggable: boolean;

    /** 是否可编辑 */
    editable: boolean;

    /** 编辑类型（仅 editable 时有效） */
    editType: EditType;

    /** 自定义编辑器组件类型（仅 editType='custom' 时有效） */
    editComponent?: string;

    /** 编辑器组件选项（透传给框架 form field 组件） */
    editOptions?: Record<string, any>;

    /** 分组统计聚合函数 */
    groupAggregator?: AggregatorType;

    /** 整表统计配置 */
    summary?: ColumnSummary;

    /** 自定义单元格模板 */
    cellTpl?: TplDecl;

    /** 自定义表头单元格模板 */
    headerTpl?: TplDecl;
}

// ══════════════════════════════════════════════════════════════
// 列分组（多表头）
// ══════════════════════════════════════════════════════════════

/**
 * 列分组定义 — 多表头的分组节点
 *
 * GroupHeaderCell 渲染为带标题的容器，children 区域放子表头。
 * 支持递归嵌套：children 中可再包含 ColumnGroupDef。
 *
 * @example
 * ```ts
 * { name: 'baseInfo', title: '基本信息', children: [
 *     { name: 'name', field: 'name', title: '姓名' },
 *     { name: 'age',  field: 'age',  title: '年龄' },
 * ]}
 * ```
 */
export interface ColumnGroupDef {
    name: string;
    title?: string;
    /** 表头 i18n key — 配置后组头标题走 `@{i18nScope}.{displayKey}` 自动翻译 */
    displayKey?: string;
    children: ColumnDefOrGroup[];
}

/**
 * 列定义或分组 — ColumnCompiler.compile() 的输入项
 */
export type ColumnDefOrGroup = ColumnDef | ColumnGroupDef;

// ══════════════════════════════════════════════════════════════
// 编译产物：表头单元格配置
// ══════════════════════════════════════════════════════════════

/**
 * 表头单元格配置 — 传给 HeaderRow setItems() 的 item 数据
 *
 * 每个 HeaderCellComponent 实例接收此配置作为 props。
 */
export interface HeaderCellConfig {
    /** 列名 */
    name: string;

    /** 表头文本（i18n key 或直接文本） */
    title?: string;

    /** 列宽 CSS 变量引用 */
    widthVar: string;

    /** 是否可排序 */
    sortable: boolean;

    /** 是否可调整列宽 */
    resizable: boolean;

    /** 对齐方式 */
    align: ColumnAlign;

    /** 自定义表头模板 */
    headerTpl?: TplDecl;
}

/**
 * 分组表头单元格配置 — 多表头的分组节点
 *
 * GroupHeaderCellComponent 接收此配置，children 区域递归创建子表头。
 */
export interface GroupHeaderCellConfig {
    /** 分组名 */
    name: string;

    /** 分组标题 */
    title?: string;

    /** 子列名列表（用于 calc() 计算宽度） */
    childNames: string[];

    /** 子表头配置（递归） */
    children: HeaderCellConfigOrGroup[];
}

/**
 * 表头单元格配置或分组
 */
export type HeaderCellConfigOrGroup = HeaderCellConfig | GroupHeaderCellConfig;

// ══════════════════════════════════════════════════════════════
// 编译产物：完整编译结果
// ══════════════════════════════════════════════════════════════

/**
 * 列编译结果 — ColumnCompiler.compile() 的返回值
 *
 * @example
 * ```ts
 * const result = ColumnCompiler.compile(columns);
 *
 * // 1. RowComponent 通过 columnMetas option 动态创建 cell
 * //    new RowComponent({ columnMetas: result.columnMetas })
 *
 * // 2. 用 headerCellConfigs 初始化表头
 * headerRow.setItems(result.headerCellConfigs);
 *
 * // 3. columnMetas 挂在行组件上，row.update() 遍历调用 cell.update()
 * // row.update(data) {
 * //     for (const meta of this._columnMetas) {
 * //         const cell = this.nodeMap[meta.name].component;
 * //         cell.update(this._getCellData(meta, data));
 * //     }
 * // }
 * ```
 */
export interface ColumnCompileResult {
    /** body 行模板 — RowComponent 动态创建 cell 时使用的 tpl */
    rowTpl: TplDecl;

    /** 表头单元格配置（支持多表头，递归结构） */
    headerCellConfigs: HeaderCellConfigOrGroup[];

    /** 列元数据数组 — 运行时由 row.update() 消费（仅叶子列） */
    columnMetas: ColumnMeta[];

    /** 表头最大深度 — 用于计算叶子行跨行高度 */
    headerDepth: number;
}

// ══════════════════════════════════════════════════════════════
// Row Body 配置
// ══════════════════════════════════════════════════════════════

/**
 * Row Body 内容定义 — 与 Container 四路一致的统一内容语义
 *
 * - string：HTML（@ 前缀 i18n 求值）
 * - (rowData) => string：HTML 求值函数（每行展开时求值）
 * - TplDecl：模板（纯 DOM 同步编译，含嵌套组件时请用组件配置）
 * - { type: 类|注册名, ...props }：组件配置对象
 *   （内置 type：'property-grid' | 'table'，其余按注册名解析）
 */
export type RowBodyContent = string | ((data: any) => string) | TplDecl | Record<string, any>;

/**
 * Row Body 配置 — TableComponent 的 rowBody option
 *
 * 配置后自动在第一列插入展开/折叠切换列（虚拟滚动模式下禁用）。
 * loader 提供时，展开时异步加载详细数据并缓存，折叠再展开不重新加载。
 *
 * @example
 * ```ts
 * // property-grid + loader
 * rowBody: {
 *     content: { type: 'property-grid', fields: [{ key: 'name' }], cols: 2 },
 *     loader: async (rowId, rowData) => fetchDetail(rowId),
 *     loadingText: '加载中...',
 * }
 *
 * // html 求值函数
 * rowBody: {
 *     content: (data) => `<div>${data.description}</div>`,
 * }
 *
 * // 嵌套子表格（dataField 从行数据提取数组字段）
 * rowBody: {
 *     content: { type: 'table', dataField: 'products', columns: [...] },
 * }
 * ```
 */
export interface RowBodyConfig {
    /** 内容定义（Container 四路 + html 求值函数） */
    content: RowBodyContent;
    loader?: (rowId: string, rowData: any) => Promise<any>;
    loadingText?: string;
    /** 实体命令（如 'get'），展开时发送命令获取行详情 */
    entityAction?: string;
    /** 实体命令参数提取的字段名（默认用 idField），从 rowData 中提取作为命令参数 */
    entityParamField?: string;
    /** 行展开详情的实体 key（默认用表自身的 entityKey）；嵌套场景下每层 rowBody 可指向不同的 EM */
    entityKey?: string;
}
