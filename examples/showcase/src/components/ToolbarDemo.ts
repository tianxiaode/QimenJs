import { Component, type TemplateDecl } from '@qimenjs/component-core';
import { ToolbarComponent } from '@qimenjs/component/toolbar/ToolbarComponent';
import type { DemoConfig } from './types';

// ── 实体工具栏演示（原 EntityToolbar 已合并到 Toolbar） ──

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
                        text: 'EntityToolbar 已合并到 ToolbarComponent，通过 pagination/crud option + entityKey 驱动。自动响应 list:loading / list:success 事件。',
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

// ── 声明式 pagination + crud 演示 ──

class ToolbarPaginationCrudDemo extends Component {
    static type = 'toolbar-pagination-crud-demo';

    _toolbar: ToolbarComponent | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-toolbar-demo',
            children: [
                {
                    tag: 'div',
                    name: 'toolbarContainer',
                    classes: 'q-toolbar-demo__toolbar',
                },
            ],
        };
    }

    onAfterInit(): void {
        const container = this.getNodeEl('toolbarContainer');
        if (container) {
            this._toolbar = new ToolbarComponent({
                entityKey: 'demo-toolbar',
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

// ── minimal 预设演示 ──

class ToolbarMinimalDemo extends Component {
    static type = 'toolbar-minimal-demo';

    _toolbar: ToolbarComponent | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-toolbar-demo',
            children: [
                {
                    tag: 'div',
                    name: 'toolbarContainer',
                    classes: 'q-toolbar-demo__toolbar',
                },
            ],
        };
    }

    onAfterInit(): void {
        const container = this.getNodeEl('toolbarContainer');
        if (container) {
            this._toolbar = new ToolbarComponent({
                pagination: 'minimal',
                crud: 'minimal',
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
    description: '工具栏组件，支持基础按钮组、声明式 pagination/crud 配置、预设模式（full/minimal），通过 entityKey 连接 EntityManager 自动响应实体事件',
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
            label: '声明式 pagination + crud（full 预设）',
            code: `const toolbar = new ToolbarComponent({
    entityKey: 'users',
    pagination: 'full',
    crud: 'full',
});

// pagination: 'full' → firstPage, prevPage, pageNum, pageTotal,
//               nextPage, lastPage, pageSize, totalRecords
// crud: 'full' → create, edit, delete, refresh, save, import, export

// 实体事件自动监听（需 entityKey）：
// list:loading → 禁用按钮，list:success → 更新分页数据`,
            component: ToolbarPaginationCrudDemo,
        },
        {
            label: '声明式 pagination + crud（minimal 预设）',
            code: `const toolbar = new ToolbarComponent({
    pagination: 'minimal',
    crud: 'minimal',
});

// pagination: 'minimal' → prevPage, pageNum, pageTotal, nextPage
// crud: 'minimal' → create, edit, delete, refresh`,
            component: ToolbarMinimalDemo,
        },
        {
            label: '逐项配置',
            code: `const toolbar = new ToolbarComponent({
    pagination: {
        firstPage: false,
        prevPage: true,
        pageNum: true,
        pageTotal: true,
        nextPage: true,
        lastPage: false,
        pageSize: { defaultPageSize: 20, pageSizes: [10, 20, 50] },
        totalRecords: true,
    },
    crud: {
        create: { variant: 'primary' },
        edit: true,
        delete: { variant: 'warning' },
        refresh: true,
        save: false,
        import: false,
        export: true,
    },
});`,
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
        {
            label: '工具栏 + 图标按钮',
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
        {
            label: '实体工具栏（EntityToolbar 已合并）',
            code: `const toolbar = new ToolbarComponent({
    entityKey: 'users',
    pagination: 'full',
    crud: 'full',
});

// 实体事件自动监听：
// list:loading → 禁用 CRUD + 翻页按钮
// list:success → 从 ctx.data.total 更新 totalRecords/totalPages

// 手动同步状态：
toolbar.syncState({ page: 2, totalPages: 10, totalRecords: 95 });
toolbar.setItemStates({ edit: false, delete: false, save: true });`,
            component: EntityToolbarInteractiveDemo,
        },
    ],
};
