/**
 * @qimenjs/component
 *
 * UI 组件层 - 组件定义 + 浮层 + z-index + 组件注册
 */

// 浮层与模板

// 基础组件
export { IconComponent } from './icon/IconComponent';
export { AvatarComponent } from './avatar/AvatarComponent';
export { CardComponent } from './card/CardComponent';

// Tabs 标签页组件（Tab + TabBar + Tabs）
export { TabComponent } from './tabs/TabComponent';
export { TabBarComponent } from './tabs/TabBarComponent';
export { TabsComponent } from './tabs/TabsComponent';

export * from './container';
export * from './button';
export { DropdownComponent } from './dropdown/DropdownComponent';
export { ToggleComponent } from './toggle/ToggleComponent';
export { ButtonGroupComponent } from './button-group/ButtonGroupComponent';
export { AlertComponent } from './alert/AlertComponent';
export { BreadcrumbComponent } from './breadcrumb/BreadcrumbComponent';
export { DividerComponent } from './divider/DividerComponent';
export { HeroComponent } from './hero/HeroComponent';
export { ProgressComponent } from './progress/ProgressComponent';
export { StatisticComponent } from './statistic/StatisticComponent';
export * from './tag';
export * from './html';

// 表单组件
export { InputComponent } from './form/InputComponent';
export { InputFieldComponent } from './form/InputFieldComponent';
export { NumberInputComponent } from './form/NumberInputComponent';
export { SelectComponent } from './form/SelectComponent';
export { SwitchComponent } from './form/SwitchComponent';
export { CheckboxGroupComponent } from './form/CheckboxGroupComponent';
export { RadioGroupComponent } from './form/RadioGroupComponent';
export { DatePickerComponent } from './form/DatePickerComponent';
export { RangePickerComponent } from './form/RangePickerComponent';
export { TimeRangePickerComponent } from './form/TimeRangePickerComponent';
export { WeekPickerComponent } from './form/WeekPickerComponent';
export { SliderComponent } from './form/SliderComponent';
export { TextareaComponent } from './form/TextareaComponent';
export { PasswordInputComponent } from './form/PasswordInputComponent';
export { FormComponent } from './form/FormComponent';
export { FormFieldComponent } from './form/FormFieldComponent';
export { InputInfoGroupComponent } from './form/InputInfoGroupComponent';

// 日期面板组件（可脱离 DatePicker 独立使用）
export { YearPanelComponent } from './date/YearPanelComponent';
export { MonthPanelComponent } from './date/MonthPanelComponent';
export { DatePanelComponent } from './date/DatePanelComponent';
export { DayGridComponent } from './date/DayGridComponent';
export { HourPanelComponent } from './date/HourPanelComponent';
export { MinutePanelComponent } from './date/MinutePanelComponent';
export { SecondPanelComponent } from './date/SecondPanelComponent';
export { DateTimePanelComponent } from './date/DateTimePanelComponent';
export { TimePanelComponent } from './date/TimePanelComponent';
export { WeekPanelComponent } from './date/WeekPanelComponent';

// 菜单组件
export { MenuItemComponent } from './menu/MenuItemComponent';
export { MenuComponent } from './menu/MenuComponent';
export { MultiMenuComponent } from './menu/MultiMenuComponent';

// 面板组件
export { PanelComponent } from './panel/PanelComponent';

// 手风琴组件
export { AccordionComponent } from './accordion/AccordionComponent';

// 列表组件
export { ListComponent } from './list/ListComponent';
export { ListItemComponent } from './list/ListItemComponent';

// 头部组件
export { HeaderComponent } from './header/HeaderComponent';

// 对话框组件
export { DialogComponent } from './dialog/DialogComponent';

// 项组组件
export { ItemGroupPooledComponent } from './itemgroup/ItemGroupPooledComponent';
export { ItemGroupStaticComponent } from './itemgroup/ItemGroupStaticComponent';

// 表格组件
export * from './table';

// 工具栏组件（含声明式 pagination/crud + 实体事件监听）
export { ToolbarComponent } from './toolbar/ToolbarComponent';
export type {
    ToolbarItemConfig,
    ToolbarItemDef,
    ToolbarState,
    ToolbarItemState,
    PaginationConfig,
    CrudConfig,
} from './toolbar/types';
export {
    createPaginationItems,
    resolvePaginationConfig,
    PAGINATION_ITEM_NAMES,
    type PaginationItemsOptions,
} from './toolbar/pagination-items';
export {
    createCrudItems,
    resolveCrudConfig,
    CRUD_ITEM_NAMES,
} from './toolbar/crud-items';

// EntityToolbar 向后兼容别名（已废弃，请用 ToolbarComponent）
export {
    EntityToolbarComponent,
    type EntityToolbarItemDef,
    type EntityToolbarState,
    type EntityToolbarItemState,
} from './entity-toolbar';

// 导航组件
export { NavItemComponent } from './nav/NavItemComponent';
export { NavComponent } from './nav/NavComponent';

export { RouteContainerComponent } from './nav/RouteContainerComponent';

// 树导航组件
export { TreeNavComponent } from './treenav/TreeNavComponent';
export { TreeNavItemComponent } from './treenav/TreeNavItemComponent';

// Markdown 组件（暂不导出，useTemplate 重构中）
// export { MarkdownEditorComponent } from '../markdown/MarkdownEditorComponent';
// export { MarkdownEditorFieldBodyComponent } from '../markdown/MarkdownEditorFieldBodyComponent';

// Label 组件
export { LabelComponent } from './label/LabelComponent';

// Fieldset 组件
export { FieldsetComponent } from './fieldset/FieldsetComponent';

// UploadButton 上传按钮组件（文件选择与上传）
export * from './button/UploadButtonComponent';

// Navbar 顶部导航栏组件（从 ItemGroupStaticComponent 派生，横向布局）
export { NavbarComponent } from './navbar/NavbarComponent';

// Href 超链接文本组件（<a> 封装，navigate 事件 + router 转发）
export * from './text';
