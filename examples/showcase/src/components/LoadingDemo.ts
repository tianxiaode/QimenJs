import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { LoadingComponent } from '@qimenjs/component-core/loading/LoadingComponent';
import { t } from '@qimenjs/i18n';
import type { DemoConfig } from './types';

// ===== 无遮罩演示 =====

class LoadingInteractiveDemo extends Component {
    static type = 'loading-interactive-demo';

    _loading: LoadingComponent | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-loading-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-loading-demo__hint',
                    name: 'hint',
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
                            name: 'areaLine1',
                        },
                        {
                            tag: 'p',
                            name: 'areaLine2',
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
        this.setNodeText(t('demo.loadingNoMaskHint'), 'hint');
        this.setNodeText(t('demo.loadingAreaLine1'), 'areaLine1');
        this.setNodeText(t('demo.loadingAreaLine2'), 'areaLine2');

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
    }

    _onHideClick(): void {
        this._loading?.hide();
    }

    _onAutoClick(): void {
        this._loading?.show();
        setTimeout(() => {
            this._loading?.hide();
        }, 3000);
    }

    onDestroy(): void {
        this._loading?.dispose();
        this._loading = null;
    }
}

// ===== 有遮罩演示 =====

class LoadingMaskDemo extends Component {
    static type = 'loading-mask-demo';

    _loading: LoadingComponent | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-loading-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-loading-demo__hint',
                    name: 'hint',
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
                    ],
                },
                {
                    tag: 'div',
                    name: 'loadingArea',
                    classes: 'q-loading-demo__area',
                    children: [
                        {
                            tag: 'p',
                            name: 'areaLine1',
                        },
                        {
                            tag: 'p',
                            name: 'areaLine2',
                        },
                        {
                            type: 'button',
                            name: 'testBtn',
                            options: { text: '@demo.loadingMaskTestBtn' },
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
            { path: 'testBtn', handler: '_onTestClick' },
        ],
    };

    onAfterInit(): void {
        this.setNodeText(t('demo.loadingMaskHint'), 'hint');
        this.setNodeText(t('demo.loadingMaskAreaLine1'), 'areaLine1');
        this.setNodeText(t('demo.loadingMaskAreaLine2'), 'areaLine2');

        const area = this.getNodeEl('loadingArea');
        if (area) {
            this._loading = new LoadingComponent({
                text: '@common.loading',
                anchor: area,
                persistent: true,
                mask: 'scoped',
            });
        }
    }

    _onShowClick(): void {
        this._loading?.show();
    }

    _onHideClick(): void {
        this._loading?.hide();
    }

    _onTestClick(): void {
        const el = this.getNodeEl('testBtn');
        if (el) {
            el.innerHTML = '<span class="q-icon q-icon-check-circle"></span> ' + t('demo.loadingMaskTestClicked');
            setTimeout(() => {
                el.textContent = t('demo.loadingMaskTestBtn');
            }, 1500);
        }
    }

    onDestroy(): void {
        this._loading?.dispose();
        this._loading = null;
    }
}

// ===== Demo 配置 =====

export const LOADING_DEMO: DemoConfig = {
    title: 'Loading 加载指示器',
    description: '在指定区域显示加载指示器，支持 show/hide 手动控制、自定义提示文字、scoped 遮罩阻塞交互',
    sections: [
        {
            label: '无遮罩',
            code: `import { LoadingComponent } from '@qimenjs/component-core/loading/LoadingComponent';

// 无遮罩：仅显示加载指示器，不阻塞用户交互
const loading = new LoadingComponent({
    text: '加载中...',
    anchor: targetElement,
    persistent: true,
    // mask 默认 null，不显示遮罩
});

loading.show();
loading.hide();`,
            component: LoadingInteractiveDemo,
        },
        {
            label: '有遮罩 (scoped)',
            code: `import { LoadingComponent } from '@qimenjs/component-core/loading/LoadingComponent';

// scoped 遮罩：覆盖 anchor 区域，阻塞用户交互
const loading = new LoadingComponent({
    text: '加载中...',
    anchor: targetElement,
    persistent: true,
    mask: 'scoped',  // 只覆盖 anchor 区域
});

// mask 选项：
// null / false — 无遮罩（默认）
// 'scoped'     — 局部遮罩，覆盖 anchor 区域
// true         — 全屏遮罩
// { color, scoped } — 自定义遮罩颜色和范围

loading.show();  // 显示 Loading + 遮罩
loading.hide();  // 隐藏 Loading + 遮罩`,
            component: LoadingMaskDemo,
        },
    ],
};
