import type { DemoConfig } from './types';

export const ITEM_GROUP_DEMO: DemoConfig = {
    title: 'ItemGroup 项组',
    description: 'ItemGroup 是多个组件的基类（ButtonGroup、Nav、List、Step、Timeline 等），提供数据驱动的子项管理、池化复用、CSS order 布局、溢出处理等能力',
    sections: [
        {
            label: '概念说明',
            code: `ItemGroupBaseComponent
├── ItemGroupStaticComponent — 静态项组（Toolbar、Form、Header、Breadcrumb、Menu）
│     子项在初始化时创建，不池化复用
└── ItemGroupPooledComponent — 池化项组（ButtonGroup、Nav、List、Step、Timeline、Table）
      子项池化复用，数据驱动增删，CSS order 排序

核心能力：
- setItems(items) — 批量设置子项数据
- add(item) / remove(key) — 增删单个子项
- getAt(index) / getComponent(name) — 获取子项实例
- count / items — 子项数量和数据
- defaultItemType — 子项默认组件类型
- direction — 布局方向（horizontal/vertical）
- overflow — 溢出处理策略`,
            template: {
                tag: 'div',
                classes: 'q-demo__hint',
                children: [
                    {
                        tag: 'p',
                        options: {
                            text: 'ItemGroup 是框架的核心抽象，以下组件都从 ItemGroup 派生：ButtonGroup（按钮组）、Nav（导航）、List（列表）、Step（步骤条）、Timeline（时间线）、Table（表格）、TabBar（标签栏）、Accordion（手风琴）、TreeNav（树导航）、Toolbar（工具栏）、Breadcrumb（面包屑）、Menu（菜单）、Header（头部）、Form（表单）。',
                        },
                    },
                    {
                        tag: 'p',
                        options: {
                            text: '两种变体：ItemGroupStaticComponent 用于子项固定的场景（如 Toolbar、Form），子项在初始化时创建；ItemGroupPooledComponent 用于数据驱动的场景（如 Nav、List），子项池化复用，通过 setItems() 批量更新。',
                        },
                    },
                ],
            },
        },
        {
            label: 'ButtonGroup — 横向按钮组',
            code: `{ type: 'button-group', options: { items: [{ text: '按钮1' }, { text: '按钮2' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'button-group',
                        options: {
                            items: [
                                { text: '新增', cls: 'q-button--primary' },
                                { text: '编辑' },
                                { text: '删除', cls: 'q-button--danger' },
                            ],
                        },
                    },
                ],
            },
        },
        {
            label: 'Nav — 导航项组（纵向）',
            code: `{ type: 'nav', options: { items: [{ text: '首页' }, { text: '产品' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '200px' },
                children: [
                    {
                        type: 'nav',
                        options: {
                            items: [
                                { text: '首页', href: '#' },
                                { text: '产品', href: '#' },
                                { text: '关于', href: '#' },
                            ],
                        },
                    },
                ],
            },
        },
        {
            label: 'List — 数据驱动列表',
            code: `{ type: 'list', options: { items: [{ title: '项目1' }, { title: '项目2' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '300px' },
                children: [
                    {
                        type: 'list',
                        options: {
                            items: [
                                { title: '设计文档', description: 'UI 设计规范' },
                                { title: '开发文档', description: 'API 接口文档' },
                                { title: '测试文档', description: '测试用例清单' },
                            ],
                        },
                    },
                ],
            },
        },
    ],
};
