import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { EntityToolbarComponent } from '@qimenjs/component/entity-toolbar/EntityToolbarComponent';
import type { DemoConfig } from './types';

class EntityToolbarInteractiveDemo extends Component {
    static type = 'entity-toolbar-interactive-demo';

    _toolbar: EntityToolbarComponent | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-entity-toolbar-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-entity-toolbar-demo__hint',
                    options: {
                        text: 'EntityToolbar 继承 ToolbarComponent，为实体操作提供声明式 pagination/crud 配置。配合 entityKey 连接 EntityManager，自动响应 list:loading / list:success 事件。',
                    },
                },
                {
                    tag: 'div',
                    name: 'toolbarContainer',
                    classes: 'q-entity-toolbar-demo__toolbar',
                },
                {
                    tag: 'div',
                    classes: 'q-entity-toolbar-demo__info',
                    children: [
                        {
                            tag: 'p',
                            options: {
                                text: '声明式配置：pagination: { firstPage, prevPage, pageNum, pageTotal, nextPage, lastPage, pageSize, totalRecords } + crud: { create, edit, delete, refresh, save }',
                            },
                        },
                        {
                            tag: 'p',
                            options: {
                                text: '自动监听实体事件：list:loading → 禁用按钮，list:success → 更新分页数据',
                            },
                        },
                    ],
                },
            ],
        };
    }

    onAfterInit(): void {
        const container = this.getNodeEl('toolbarContainer');
        if (container) {
            this._toolbar = new EntityToolbarComponent({
                entityKey: 'demo-entity-toolbar',
                pagination: {
                    firstPage: true,
                    prevPage: true,
                    pageNum: true,
                    pageTotal: true,
                    nextPage: true,
                    lastPage: true,
                    pageSize: true,
                    totalRecords: true,
                },
                crud: {
                    create: true,
                    edit: true,
                    delete: true,
                    refresh: true,
                    save: true,
                },
            });
            container.appendChild(this._toolbar.el);
        }
    }

    onDestroy(): void {
        this._toolbar?.dispose();
        this._toolbar = null;
    }
}

export const ENTITY_TOOLBAR_DEMO: DemoConfig = {
    title: 'EntityToolbar 实体工具栏',
    description: '继承 ToolbarComponent，声明式配置 pagination/crud 按钮，通过 entityKey 自动监听实体事件（list:loading/list:success），适用于数据列表页面的操作工具栏',
    sections: [
        {
            label: '声明式配置',
            code: `const toolbar = new EntityToolbarComponent({
    entityKey: 'users',
    pagination: {
        firstPage: true, prevPage: true,
        pageNum: true, pageTotal: true,
        nextPage: true, lastPage: true,
        pageSize: true, totalRecords: true,
    },
    crud: {
        create: true, edit: true,
        delete: true, refresh: true, save: true,
    },
});

// 实体事件自动监听：
// list:loading → 禁用 CRUD + 翻页按钮
// list:success → 从 ctx.data.total 更新 totalRecords/totalPages

// 手动同步状态：
toolbar.update({ page: 2, totalPages: 10, totalRecords: 95 });
toolbar.setItemStates({ edit: false, delete: false, save: true });`,
            component: EntityToolbarInteractiveDemo,
        },
    ],
};
