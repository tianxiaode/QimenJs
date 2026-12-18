import { Component, type TemplateDecl } from '@qimenjs/component-core';
import { ToolbarComponent } from '@qimenjs/component/toolbar/ToolbarComponent';
import type { DemoConfig } from './types';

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

export const ENTITY_TOOLBAR_DEMO: DemoConfig = {
    title: 'EntityToolbar 实体工具栏（已合并到 Toolbar）',
    description: 'EntityToolbar 已废弃，功能合并到 ToolbarComponent。通过 pagination/crud option 配置按钮，entityKey 连接 EntityManager 自动监听实体事件',
    sections: [
        {
            label: '声明式配置（使用 ToolbarComponent）',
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
