/**
 * showcase 组件注册入口
 *
 * component-core 包内组件通过集中注册入口完成注册，
 * component 包内组件按需 import 并显式注册。
 *
 * !! 规则：showcase 新增组件用法时，必须在此文件补充对应注册，
 * 否则 `type: 'xxx'` 无法解析。使用深路径导入，避免全量打包。
 */

// component-core 全部组件集中注册
import '@qimenjs/component-core/register';

// entity 模块注册（触发各 Manager 的 register() 和 DataDispatchCenter 初始化）
import '@qimenjs/entity';

// 验证处理器注册（format/range/required 等规则才能生效）
import { bootstrapValidators } from '@qimenjs/validation';
bootstrapValidators();

// component 包组件按需注册（深路径导入，避免全量打包）
import {
    ButtonComponent,
    ButtonGroupComponent,
    CardComponent,
    AvatarComponent,
    NavbarComponent,
    HrefComponent,
    TextComponent,
    HeroComponent,
    TagComponent,
    DropdownComponent,
    MenuComponent,
    MenuItemComponent,
    MultiMenuComponent,
    ToggleComponent,
    RouteContainerComponent,
    DividerComponent,
    HtmlComponent,
    IconComponent,
    LabelComponent,
    FieldsetComponent,
    HeaderComponent,
    PanelComponent,
    TabComponent,
    TabBarComponent,
    TabsComponent,
    BreadcrumbComponent,
    NavItemComponent,
    NavComponent,
    TreeNavComponent,
    TreeNavItemComponent,
    AlertComponent,
    AccordionComponent,
    ListComponent,
    ListItemComponent,
    ProgressComponent,
    StatisticComponent,
    TableComponent,
    RowComponent,
    TableHeaderComponent,
    HeaderCellComponent,
    GroupHeaderCellComponent,
    GroupSummaryRowComponent,
    ExpandCellComponent,
    InputComponent,
    NumberInputComponent,
    SelectComponent,
    SwitchComponent,
    CheckboxGroupComponent,
    RadioGroupComponent,
    DatePickerComponent,
    RangePickerComponent,
    TimeRangePickerComponent,
    SliderComponent,
    TextareaComponent,
    PasswordInputComponent,
    FormComponent,
    FormFieldComponent,
    YearPanelComponent,
    MonthPanelComponent,
    DatePanelComponent,
    DayGridComponent,
    HourPanelComponent,
    MinutePanelComponent,
    SecondPanelComponent,
    DateTimePanelComponent,
    TimePanelComponent,
    WeekPanelComponent,
    WeekPickerComponent,
} from '@qimenjs/component';
import {
    StepComponent,
    StepItemComponent,
    TimelineComponent,
    TimelineItemComponent,
    RatingComponent,
    OneTimePasswordComponent,
    PropertyGridComponent,
    PropertyFieldComponent,
} from '@qimenjs/component-advanced';
import {
    DialogComponent,
    ToolbarComponent,
    EntityToolbarComponent,
} from '@qimenjs/component';
ButtonComponent.register();
ButtonGroupComponent.register();
CardComponent.register();
AvatarComponent.register();
NavbarComponent.register();
HrefComponent.register();
TextComponent.register();
HeroComponent.register();
TagComponent.register();
DropdownComponent.register();
MenuComponent.register();
MenuItemComponent.register();
MultiMenuComponent.register();
ToggleComponent.register();
RouteContainerComponent.register();
DividerComponent.register();
HtmlComponent.register();
IconComponent.register();
LabelComponent.register();
TextComponent.register();
FieldsetComponent.register();
HeaderComponent.register();
PanelComponent.register();
TabComponent.register();
TabBarComponent.register();
TabsComponent.register();
BreadcrumbComponent.register();
NavItemComponent.register();
NavComponent.register();
TreeNavComponent.register();
TreeNavItemComponent.register();
AlertComponent.register();
AccordionComponent.register();
ListComponent.register();
ListItemComponent.register();
ProgressComponent.register();
StatisticComponent.register();
TableComponent.register();
RowComponent.register();
TableHeaderComponent.register();
HeaderCellComponent.register();
GroupHeaderCellComponent.register();
GroupSummaryRowComponent.register();
ExpandCellComponent.register();
PropertyGridComponent.register();
PropertyFieldComponent.register();
StepComponent.register();
StepItemComponent.register();
TimelineComponent.register();
TimelineItemComponent.register();
RatingComponent.register();
OneTimePasswordComponent.register();
DialogComponent.register();
ToolbarComponent.register();
EntityToolbarComponent.register();
InputComponent.register();
NumberInputComponent.register();
SelectComponent.register();
SwitchComponent.register();
CheckboxGroupComponent.register();
RadioGroupComponent.register();
DatePickerComponent.register();
RangePickerComponent.register();
TimeRangePickerComponent.register();
SliderComponent.register();
TextareaComponent.register();
PasswordInputComponent.register();
FormComponent.register();
FormFieldComponent.register();
YearPanelComponent.register();
MonthPanelComponent.register();
DatePanelComponent.register();
DayGridComponent.register();
HourPanelComponent.register();
MinutePanelComponent.register();
SecondPanelComponent.register();
DateTimePanelComponent.register();
TimePanelComponent.register();
WeekPanelComponent.register();
WeekPickerComponent.register();
