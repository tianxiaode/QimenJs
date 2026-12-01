import type { DemoConfig } from './types';

export const TOOLBAR_DEMO: DemoConfig = {
    title: 'Toolbar 工具栏',
    description: '横向布局的工具栏组件，从 ItemGroupStaticComponent 派生，默认 direction: horizontal，适合放置操作按钮组',
    sections: [
        {
            label: '基础工具栏',
            code: `{ type: 'toolbar', options: { items: [{ type: 'button', text: '操作' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            items: [
                                { type: 'button', text: '新建', cls: 'q-button--primary' },
                                { type: 'button', text: '编辑' },
                                { type: 'button', text: '删除', cls: 'q-button--danger' },
                                { type: 'button', text: '导出' },
                            ],
                        },
                    },
                ],
            },
        },
        {
            label: '带分隔符的工具栏',
            code: `{ type: 'toolbar', options: { items: [..., { type: 'divider' }, ...] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            items: [
                                { type: 'button', text: '保存', cls: 'q-button--primary' },
                                { type: 'button', text: '撤销' },
                                { type: 'button', text: '重做' },
                                { type: 'divider' },
                                { type: 'button', text: '导入' },
                                { type: 'button', text: '导出' },
                            ],
                        },
                    },
                ],
            },
        },
        {
            label: '纵向工具栏',
            code: `{ type: 'toolbar', options: { direction: 'vertical', items: [...] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { flexDirection: 'column' },
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            direction: 'vertical',
                            items: [
                                { type: 'button', text: '操作1' },
                                { type: 'button', text: '操作2' },
                                { type: 'button', text: '操作3' },
                            ],
                        },
                    },
                ],
            },
        },
        {
            label: '工具栏 + 图标按钮',
            code: `{ type: 'toolbar', options: { items: [{ type: 'icon', iconCls: 'q-search' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            items: [
                                { type: 'icon', iconCls: 'q-search', clickable: true },
                                { type: 'icon', iconCls: 'q-refresh', clickable: true },
                                { type: 'icon', iconCls: 'q-settings', clickable: true },
                                { type: 'divider' },
                                { type: 'button', text: '保存', cls: 'q-button--primary' },
                            ],
                        },
                    },
                ],
            },
        },
    ],
};
