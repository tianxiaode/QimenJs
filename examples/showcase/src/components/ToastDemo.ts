import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { toast } from '@qimenjs/component-core/imperative/api';
import type { DemoConfig } from './types';

class ToastInteractiveDemo extends Component {
    static type = 'toast-interactive-demo';

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-toast-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-toast-demo__controls',
                    children: [
                        {
                            type: 'button',
                            name: 'infoBtn',
                            options: { text: '@demo.toastInfo' },
                        },
                        {
                            type: 'button',
                            name: 'successBtn',
                            options: { text: '@demo.toastSuccess', color: 'success' },
                        },
                        {
                            type: 'button',
                            name: 'warningBtn',
                            options: { text: '@demo.toastWarning', color: 'warning' },
                        },
                        {
                            type: 'button',
                            name: 'errorBtn',
                            options: { text: '@demo.toastError', color: 'error' },
                        },
                        {
                            type: 'button',
                            name: 'durationBtn',
                            options: { text: '@demo.toastDuration' },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-toast-demo__hint',
                    options: {
                        text: '@demo.toastHint',
                    },
                },
            ],
        };
    }

    domEvents: DomEventsMap = {
        click: [
            { path: 'infoBtn', handler: '_onInfoClick' },
            { path: 'successBtn', handler: '_onSuccessClick' },
            { path: 'warningBtn', handler: '_onWarningClick' },
            { path: 'errorBtn', handler: '_onErrorClick' },
            { path: 'durationBtn', handler: '_onDurationClick' },
        ],
    };

    _onInfoClick(): void {
        toast({ message: '@demo.toastInfoMsg', toastType: 'info' });
    }

    _onSuccessClick(): void {
        toast({ message: '@demo.toastSuccessMsg', toastType: 'success' });
    }

    _onWarningClick(): void {
        toast({ message: '@demo.toastWarningMsg', toastType: 'warning' });
    }

    _onErrorClick(): void {
        toast({ message: '@demo.toastErrorMsg', toastType: 'error' });
    }

    _onDurationClick(): void {
        toast({ message: '@demo.toastDurationMsg', toastType: 'info', duration: 5000 });
    }
}

export const TOAST_DEMO: DemoConfig = {
    title: 'Toast 消息提示',
    description: '轻量级消息提示，支持 info/success/warning/error 四种类型、自定义持续时间、排队显示（最多5条同时展示）',
    sections: [
        {
            label: '命令式 API',
            code: `import { toast } from '@qimenjs/component-core/imperative/api';

// 信息提示（默认3秒）
toast('消息内容');
toast({ message: '消息内容', toastType: 'info' });

// 成功提示
toast({ message: '操作成功', toastType: 'success' });

// 警告提示
toast({ message: '请注意', toastType: 'warning' });

// 错误提示
toast({ message: '操作失败', toastType: 'error' });

// 自定义持续时间
toast({ message: '显示5秒', duration: 5000 });`,
            component: ToastInteractiveDemo,
        },
    ],
};
