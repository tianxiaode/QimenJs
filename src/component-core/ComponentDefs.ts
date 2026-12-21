import { Definitions } from '@/composable/types';
import { HIDDEN_MODE } from './constants';
import { OPTION_ATTRIBUTE_PROPS, OPTION_CLS_PROPS, OPTION_STYLE_PROPS } from './constants';

export const ComponentDefs: Definitions = {
    /** 组件类型 — 控制组件的类型和用途 */
    options: {
        /** 组件状态 — 控制组件的启用状态 */
        disable: false,
        /** 控制组件是否隐藏 — 控制组件的显示状态 */
        hidden: false,
        /**
         * 控制组件隐藏模式 - 可根据该值返回对应的css样式，
         * 值包括 'display'、'visibility'、'opacity' 等，具体样式由组件实现。默认为 'display'。
         * */
        hiddenMode: HIDDEN_MODE.display,
        /** 组件顺序 — 控制组件的显示顺序 */
        order: 0,
        /** 组件行为 -与事件绑定相关，不如发布实体的save事件 */
        action: null,
        /** 组件行为数据 — 与 action 配合，携带额外事件数据，自动流入 defaultEventData 和委托事件 */
        actionData: null,
        /** 组件角色 — 控制组件的类型和用途 */
        role: null,
        /** 组件样式 — 控制组件的样式 */
        style: null,
        /** 组件类名 — 控制组件的类名 */
        classes: null,
        /** 额外 CSS 类名 — 通过 addCls 添加到根节点 */
        cls: null,
        /** 组件提示信息 — 控制组件的提示信息 */
        hint: null,
        /** 组件属性 — 控制组件的属性 */
        attributes: null,
        /** 组件鼠标样式 — 控制组件的鼠标样式 */
        cursor: null,
        /** 组件圆角 — 档位名(none/xs/sm/md/lg/xl/round)或直接CSS值(如4px)，null跟随全局 */
        radius: null,
        /** 文字装饰 — 'underline'/'line-through'/'overline'/'none'，走 setStyles 透传 */
        textDecoration: null,
        /**
         * 边框开关 — 控制组件边框
         *
         * - null（默认）：不干预，恢复组件自身边框样式
         * - true：附加全局默认边框（q-border 类）
         * - false/'none'：去除边框（q-border-none 类，!important 压过组件默认边框）
         * - CSS 简写字符串（如 '1px solid red'）或 { width, style, color } 对象：直接覆盖
         */
        border: null,
        /** 是否浮动组件 — 浮动组件初始化时不播放进入动画 */
        isFloat: false,
        /** 是否常驻浮层 — hide 时 display:none 而非从 DOM 移除，show 时复用已挂载元素 */
        persistent: false,
        /** 定位样式 */
        left: null,
        top: null,
        right: null,
        bottom: null,
        width: null,
        height: null,
        minWidth: null,
        maxWidth: null,
        minHeight: null,
        maxHeight: null,
        /** 显示类型 — 'flex'/'inline-flex'/'grid'，走 layout.css 全局类 */
        display: null,
        /** flex 方向 — 'row'/'col'/'row-reverse'/'col-reverse'，走 layout.css 全局类 */
        flexDirection: null,
        /** 交叉轴对齐 — 'start'/'center'/'end'/'stretch'/'baseline'，走 layout.css 全局类 */
        alignItems: null,
        /** 主轴对齐 — 'start'/'center'/'end'/'between'/'around'/'evenly'，走 layout.css 全局类 */
        justifyContent: null,
        /** flex 换行 — 'wrap'/'nowrap'/'wrap-reverse'，走 layout.css 全局类 */
        flexWrap: null,
        /** flex 收缩 — '0'/'1'，走 layout.css 全局类（.flex-shrink-0） */
        flexShrink: null,
        /** 定位方式 — 'relative'/'absolute'/'fixed'/'sticky'/'static'，走 layout.css 全局类 */
        position: null,
        gridColumn: null,
        zIndex: null,
        transform: null,
        /** 权限配置 — 控制组件的访问权限 */
        permission: null,
        cssPrefix: null,
        /** 定义组件角标 */
        badge: null,
        /** 组件提示信息 */
        tooltip: null,
        /** 对话框 */
        dialog: null,
        /** 弹出层 */
        popover: null,
        /** 指示器配置 */
        indicator: null,
        /** 加载配置 */
        loading: null,
        /** 浮层锚点元素 — 用于 OverlayAbility 定位的参照 DOM 元素 */
        anchor: null,
        /** 浮层定位方向 — top/bottom/left/right/center/anchor-center */
        placement: null,
        /** 浮层偏移量 — 与 anchor 的间距（px） */
        offset: null,
        /** 浮层对齐方式 — 'start'=左/顶对齐，'center'=居中，'end'=右/底对齐 */
        align: null,
        /** 浮层 z-index 档位 — dropdown(1050)/tooltip(1080) 等 */
        zIndexLevel: null,
        /** 遮罩配置 — false/true/'scoped'/'global'/{color,scoped} */
        mask: null,
        /** 箭头自定义 CSS 类 — 附加到 anchorNode 指定的节点上 */
        arrowCls: null,
        /** 组件尺寸 — sm/md/lg/xl/2xl，走全局 q-size--* CSS 类 */
        size: null,
        /** 组件颜色方案 — primary/secondary/success/warning/error/info，走组件 BEM */
        color: null,
        /** 额外配置 — 透传给浮层/子组件实例的补充数据，不参与组件自身的 option change 机制 */
        extra: null,
    },

    fields: {
        /** 组件id — 控制组件的唯一标识符 */
        id: null,
        /** 是否有父组件 — 控制组件是否为子组件容器 */
        hasParent: false,
        /** 组件容器 — 控制组件的容器，用于管理组件的生命周期和状态管理  */
        container: null,
        /** 组件el */
        el: null,
        /** 组件dom元素，用于管理组件的生命周期和状态管理  */
        nodeElements: {},
        /** 子组件实例对象映射表，用于管理子组件的生命周期和状态管理  */
        nodeInstances: {},
        /** 所有子组件实例数组（含无名组件） */
        childComponentList: [],
        /** 组件是否为子组件容器 — 控制组件是否可容纳其他组件 */
        isItemContainer: false,
        /** 组件委托事件定义 */
        domEvents: null,
        /** 事件监听 */
        listens: null,
        /** 组件事件key- 用于组件之间订阅和发送事件的唯一标识符  */
        eventKey: null,
        /** 自动生成 eventKey（未指定 eventKey 时生成 evt-${id}） */
        autoEventKey: false,
        /**
         * 组件实体key — 用于与实体通信时订阅和发送实体事件的唯一标识符
         */
        entityKey: null,
        /** 自动生成 entityKey（未指定 entityKey 时生成 ent-${id}） */
        autoEntityKey: false,
        /** 组件动画配置 */
        animation: null,
        /**
         * 拖拽开关 — 控制组件是否可拖拽
         *
         * 两种使用场景：
         * 1. **Self-Drag（自身拖动）**：如 Dialog 窗口拖动
         *    - drag: true → 启用，使用 dragHandle 或模板中的 drag 节点作为手柄
         *    - drag: false → 禁用
         *
         * 2. **Drag & Drop（拖放交互）**：如卡片拖入容器
         *    - drag: true → 启用，dragType 自动使用 component.type
         *    - drag: { type: 'item' } → 启用，伪装为 'item' 类型
         *
         * @example
         * class DialogComponent extends Component {
         *   _drag = { handle: 'header' };                    // 启用拖拽
         *   // new DialogComponent({ drag: false }) → 禁用
         * }
         *
         * class CardComponent extends Component {
         *   _drag: true
         * };                    // 拖拽类型自动为 'Card'（类名派生）
         *   // 拖到容器时，容器 accept: [CardComponent] 即可匹配
         * }
         */
        drag: null,
        /**
         * 放置区开关 — 控制组件是否可接收拖放
         *
         * - `true`：启用，使用 dropZone 或模板中的 drop 节点作为放置区
         * - `false`：禁用（覆盖模板中的 drop 声明）
         * - `DropDecl`：启用并带配置（accept、activeClass 等）
         * - `undefined`：使用模板中的默认声明
         *
         * @example
         * class ContainerComponent extends Component {
         *   drop = { accept: [CardComponent], zone: 'content' };   // 启用放置区
         *   // new ContainerComponent({ drop: false }) → 禁用
         * }
         */
        drop: null,
        /** 锚点节点名称 — 模板中箭头/锚点节点的 name，默认 'arrow' */
        anchorNode: 'arrow',
    },

    privateFields: {
        _initializing: false,
        _templateInitialized: false,
    },

    overrides: {
        _onOptionChange(key: string, value: any, old: any): void {
            if (value === old) return;
            if (OPTION_STYLE_PROPS.has(key)) {
                this.setStyles({ [key]: value });
                return;
            }
            if (OPTION_ATTRIBUTE_PROPS.has(key)) {
                this.setAttributes({ [key]: value });
                return;
            }
            if (OPTION_CLS_PROPS.has(key)) {
                if (old) this.removeCls(old);
                if (value) this.addCls(value);
                return;
            }
        },
    },
};
