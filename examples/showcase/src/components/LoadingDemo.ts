import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { LoadingComponent } from '@qimenjs/component-core/loading/LoadingComponent';
import { t } from '@qimenjs/i18n';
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
                        text: '@demo.loadingHint',
                    },
                },
                {
                    tag: 'div',
                    classes: 'q-loading-demo__controls',
                    children: [
                        {
                            type: 'button',
                            name: 'showBtn',
                            options: { text: '@demo.loadingShow', color: 'primary' },
                        },
                        {
                            type: 'button',
                            name: 'hideBtn',
                            options: { text: '@demo.loadingHide' },
                        },
                        {
                            type: 'button',
                            name: 'autoBtn',
                            options: { text: '@demo.loadingAuto' },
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
                            options: { text: '@demo.loadingAreaLine1' },
                        },
                        {
                            tag: 'p',
                            options: { text: '@demo.loadingAreaLine2' },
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
                text: '@common.loading',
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
