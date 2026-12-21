import { Component, type TemplateDecl } from '@qimenjs/component-core';
import { ToolbarComponent } from '@qimenjs/component/toolbar/ToolbarComponent';
import type { DemoConfig } from './types';

// ── 实体工具栏交互式演示 ──

class EntityToolbarInteractiveDemo extends Component {
    static type = 'entity-toolbar-interactive-demo';

    _toolbar: ToolbarComponent | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-entity-toolbar-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-entity-toolbar-demo__hint',
                    options: {
                        text: '通过 entityKey 连接 EntityManager，自动响应 list:loading / list:success 事件。',
                    },
                },
                {
                    tag: 'div',
                    name: 'toolbarContainer',
                    classes: 'q-entity-toolbar-demo__toolbar',
                },
            ],
        };
    }

    onAfterInit(): void {
        const container = this.getNodeEl('toolbarContainer');
        if (container) {
            this._toolbar = new ToolbarComponent({
                entityKey: 'demo-entity-toolbar',
                pagination: 'full',
                crud: 'full',
            });
            container.appendChild(this._toolbar.el);
        }
    }

    onDestroy(): void {
        this._toolbar?.dispose();
        this._toolbar = null;
    }
}

export const TOOLBAR_DEMO: DemoConfig = {
    title: 'Toolbar 工具栏',
    description: '工具栏组件，支持通用按钮组、声明式分页/CRUD 配置、预设模式（full/minimal），通过 entityKey 连接 EntityManager 自动响应实体事件',
    sections: [
        // ═══════════════ 通用 ═══════════════
        {
            label: '通用 — 基础按钮组',
            code: `{ type: 'toolbar', options: { items: [{ type: 'button', text: '新建' }] } }`,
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
            label: '通用 — 带分隔符',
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
            label: '通用 — 纵向工具栏',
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
            label: '通用 — 图标按钮',
            code: `{ type: 'toolbar', options: { items: [{ type: 'icon', iconCls: 'q-icon-search' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            items: [
                                { type: 'icon', iconCls: 'q-icon-search', clickable: true },
                                { type: 'icon', iconCls: 'q-icon-refresh', clickable: true },
                                { type: 'icon', iconCls: 'q-icon-settings', clickable: true },
                                { type: 'divider' },
                                { type: 'button', text: '保存', cls: 'q-button--primary' },
                            ],
                        },
                    },
                ],
            },
        },
        // ═══════════════ 分页 ═══════════════
        {
            label: '分页 — 简单预设（minimal）',
            code: `{ type: 'toolbar', options: { pagination: 'minimal' } }

// pagination: 'minimal' → prevPage, pageNum, pageTotal, nextPage`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            pagination: 'minimal',
                        },
                    },
                ],
            },
        },
        {
            label: '分页 — 完整预设（full）',
            code: `{ type: 'toolbar', options: { pagination: 'full' } }

// pagination: 'full' → firstPage, prevPage, pageNum, pageTotal,
//               nextPage, lastPage, pageSize, totalRecords`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            pagination: 'full',
                        },
                    },
                ],
            },
        },
        // ═══════════════ CRUD ═══════════════
        {
            label: 'CRUD — 简单预设（minimal）',
            code: `{ type: 'toolbar', options: { crud: 'minimal' } }

// crud: 'minimal' → create, edit, delete, refresh`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            crud: 'minimal',
                        },
                    },
                ],
            },
        },
        {
            label: 'CRUD — 完整预设（full）',
            code: `{ type: 'toolbar', options: { crud: 'full' } }

// crud: 'full' → create, edit, delete, refresh, save, import, export`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            crud: 'full',
                        },
                    },
                ],
            },
        },
        // ═══════════════ 组合 ═══════════════
        {
            label: '组合 — 分页 + CRUD（full）',
            code: `{ type: 'toolbar', options: { pagination: 'full', crud: 'full' } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            pagination: 'full',
                            crud: 'full',
                        },
                    },
                ],
            },
        },
        {
            label: '组合 — 分页 + CRUD（minimal）',
            code: `{ type: 'toolbar', options: { pagination: 'minimal', crud: 'minimal' } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            pagination: 'minimal',
                            crud: 'minimal',
                        },
                    },
                ],
            },
        },
        {
            label: '逐项配置',
            code: `{ type: 'toolbar', options: {
    pagination: {
        firstPage: false, prevPage: true, pageNum: true,
        pageTotal: true, nextPage: true, lastPage: false,
    },
    crud: {
        create: true, edit: true, delete: true, refresh: true,
    },
} }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'toolbar',
                        options: {
                            pagination: {
                                firstPage: false,
                                prevPage: true,
                                pageNum: true,
                                pageTotal: true,
                                nextPage: true,
                                lastPage: false,
                            },
                            crud: {
                                create: true,
                                edit: true,
                                delete: true,
                                refresh: true,
                            },
                        },
                    },
                ],
            },
        },
        // ═══════════════ 实体工具栏 ═══════════════
        {
            label: '实体工具栏（entityKey 驱动）',
            code: `const toolbar = new ToolbarComponent({
    entityKey: 'users',
    pagination: 'full',
    crud: 'full',
});

// 实体事件自动监听：
// list:loading → 禁用 CRUD + 翻页按钮
// list:success → 从 ctx.data.total 更新 totalRecords/totalPages`,
            component: EntityToolbarInteractiveDemo,
        },
    ],
};
