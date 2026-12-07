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
                    classes: 'q-toast-demo__position',
                    children: [
                        {
                            type: 'button',
                            name: 'topLeftBtn',
                            options: { text: '@demo.toastTopLeft', color: 'primary', size: 'small' },
                        },
                        {
                            type: 'button',
                            name: 'topCenterBtn',
                            options: { text: '@demo.toastTopCenter', color: 'primary', size: 'small' },
                        },
                        {
                            type: 'button',
                            name: 'topRightBtn',
                            options: { text: '@demo.toastTopRight', color: 'primary', size: 'small' },
                        },
                        {
                            type: 'button',
                            name: 'bottomLeftBtn',
                            options: { text: '@demo.toastBottomLeft', color: 'primary', size: 'small' },
                        },
                        {
                            type: 'button',
                            name: 'bottomCenterBtn',
                            options: { text: '@demo.toastBottomCenter', color: 'primary', size: 'small' },
                        },
                        {
                            type: 'button',
                            name: 'bottomRightBtn',
                            options: { text: '@demo.toastBottomRight', color: 'primary', size: 'small' },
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
            { path: 'topLeftBtn', handler: '_onTopLeftClick' },
            { path: 'topCenterBtn', handler: '_onTopCenterClick' },
            { path: 'topRightBtn', handler: '_onTopRightClick' },
            { path: 'bottomLeftBtn', handler: '_onBottomLeftClick' },
            { path: 'bottomCenterBtn', handler: '_onBottomCenterClick' },
            { path: 'bottomRightBtn', handler: '_onBottomRightClick' },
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

    _onTopLeftClick(): void {
        toast({ message: '@demo.toastTopLeftMsg', toastType: 'info', alignment: 'top-left' });
    }

    _onTopCenterClick(): void {
        toast({ message: '@demo.toastTopCenterMsg', toastType: 'info', alignment: 'top' });
    }

    _onTopRightClick(): void {
        toast({ message: '@demo.toastTopRightMsg', toastType: 'info', alignment: 'top-right' });
    }

    _onBottomLeftClick(): void {
        toast({ message: '@demo.toastBottomLeftMsg', toastType: 'info', alignment: 'bottom-left' });
    }

    _onBottomCenterClick(): void {
        toast({ message: '@demo.toastBottomCenterMsg', toastType: 'info', alignment: 'bottom' });
    }

    _onBottomRightClick(): void {
        toast({ message: '@demo.toastBottomRightMsg', toastType: 'info', alignment: 'bottom-right' });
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
toast({ message: '显示5秒', duration: 5000 });

// 指定显示位置
toast({ message: '左上角', alignment: 'top-left' });
toast({ message: '顶部居中', alignment: 'top' });
toast({ message: '右上角(默认)', alignment: 'top-right' });
toast({ message: '左下角', alignment: 'bottom-left' });
toast({ message: '底部居中', alignment: 'bottom' });
toast({ message: '右下角', alignment: 'bottom-right' });`,
            component: ToastInteractiveDemo,
        },
    ],
};
