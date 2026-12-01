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
                            tag: 'button',
                            name: 'infoBtn',
                            classes: 'q-toast-demo__btn q-toast-demo__btn--info',
                            options: { text: 'Info 信息' },
                        },
                        {
                            tag: 'button',
                            name: 'successBtn',
                            classes: 'q-toast-demo__btn q-toast-demo__btn--success',
                            options: { text: 'Success 成功' },
                        },
                        {
                            tag: 'button',
                            name: 'warningBtn',
                            classes: 'q-toast-demo__btn q-toast-demo__btn--warning',
                            options: { text: 'Warning 警告' },
                        },
                        {
                            tag: 'button',
                            name: 'errorBtn',
                            classes: 'q-toast-demo__btn q-toast-demo__btn--error',
                            options: { text: 'Error 错误' },
                        },
                        {
                            tag: 'button',
                            name: 'durationBtn',
                            classes: 'q-toast-demo__btn',
                            options: { text: '自定义时长 5s' },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-toast-demo__hint',
                    options: {
                        text: '点击按钮在右上角显示 Toast 消息提示。Toast 自动消失，支持排队显示（最多5条同时展示）。',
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
        toast({ message: '这是一条信息提示', toastType: 'info' });
    }

    _onSuccessClick(): void {
        toast({ message: '操作成功完成！', toastType: 'success' });
    }

    _onWarningClick(): void {
        toast({ message: '请注意此警告信息', toastType: 'warning' });
    }

    _onErrorClick(): void {
        toast({ message: '操作失败，请重试', toastType: 'error' });
    }

    _onDurationClick(): void {
        toast({ message: '这条消息会显示5秒', toastType: 'info', duration: 5000 });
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
