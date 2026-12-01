import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { LoadingComponent } from '@qimenjs/component-core/loading/LoadingComponent';
import type { DemoConfig } from './types';

class LoadingInteractiveDemo extends Component {
    static type = 'loading-interactive-demo';

    _loading: LoadingComponent | null = null;
    _isLoading: boolean = false;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-loading-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-loading-demo__hint',
                    options: {
                        text: '点击按钮在指定区域显示/隐藏 Loading 加载指示器。Loading 会覆盖目标区域，阻止用户交互。',
                    },
                },
                {
                    tag: 'div',
                    classes: 'q-loading-demo__controls',
                    children: [
                        {
                            tag: 'button',
                            name: 'showBtn',
                            classes: 'q-loading-demo__btn',
                            options: { text: '显示 Loading' },
                        },
                        {
                            tag: 'button',
                            name: 'hideBtn',
                            classes: 'q-loading-demo__btn',
                            options: { text: '隐藏 Loading' },
                        },
                        {
                            tag: 'button',
                            name: 'autoBtn',
                            classes: 'q-loading-demo__btn',
                            options: { text: '自动3秒后隐藏' },
                        },
                    ],
                },
                {
                    tag: 'div',
                    name: 'loadingArea',
                    classes: 'q-loading-demo__area',
                    children: [
                        {
                            tag: 'p',
                            options: { text: '这是 Loading 覆盖的目标区域' },
                        },
                        {
                            tag: 'p',
                            options: { text: 'Loading 显示时此区域被遮罩覆盖' },
                        },
                    ],
                },
            ],
        };
    }

    domEvents: DomEventsMap = {
        click: [
            { path: 'showBtn', handler: '_onShowClick' },
            { path: 'hideBtn', handler: '_onHideClick' },
            { path: 'autoBtn', handler: '_onAutoClick' },
        ],
    };

    onAfterInit(): void {
        const area = this.getNodeEl('loadingArea');
        if (area) {
            this._loading = new LoadingComponent({
                text: '加载中...',
                anchor: area,
                persistent: true,
            });
        }
    }

    _onShowClick(): void {
        this._loading?.show();
        this._isLoading = true;
    }

    _onHideClick(): void {
        this._loading?.hide();
        this._isLoading = false;
    }

    _onAutoClick(): void {
        this._loading?.show();
        this._isLoading = true;
        setTimeout(() => {
            this._loading?.hide();
            this._isLoading = false;
        }, 3000);
    }

    onDestroy(): void {
        this._loading?.dispose();
        this._loading = null;
    }
}

export const LOADING_DEMO: DemoConfig = {
    title: 'Loading 加载指示器',
    description: '在指定区域显示加载指示器，覆盖目标区域阻止交互，支持 show/hide 手动控制和自定义提示文字',
    sections: [
        {
            label: '交互演示',
            code: `import { LoadingComponent } from '@qimenjs/component-core/loading/LoadingComponent';

const loading = new LoadingComponent({
    text: '加载中...',
    anchor: targetElement,
    persistent: true,
});

loading.show();
loading.hide();

// 自动定时隐藏
loading.show();
setTimeout(() => loading.hide(), 3000);`,
            component: LoadingInteractiveDemo,
        },
    ],
};
