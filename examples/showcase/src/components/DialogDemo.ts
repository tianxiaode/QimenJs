import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { msgbox } from '@qimenjs/component-core/imperative/api';
import { getI18nManager, t } from '@qimenjs/i18n';
import type { DemoConfig } from './types';

class DialogInteractiveDemo extends Component {
    static type = 'dialog-interactive-demo';

    _resultText: string = '';

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-dialog-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-dialog-demo__controls',
                    children: [
                        {
                            type: 'button',
                            name: 'alertBtn',
                            options: { text: '@demo.alertBtn' },
                        },
                        {
                            type: 'button',
                            name: 'confirmBtn',
                            options: { text: '@demo.confirmBtn' },
                        },
                        {
                            type: 'button',
                            name: 'promptBtn',
                            options: { text: '@demo.promptBtn' },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-dialog-demo__result',
                    name: 'result',
                    options: { text: '@demo.clickHint' },
                },
            ],
        };
    }

    domEvents: DomEventsMap = {
        click: [
            { path: 'alertBtn', handler: '_onAlertClick' },
            { path: 'confirmBtn', handler: '_onConfirmClick' },
            { path: 'promptBtn', handler: '_onPromptClick' },
        ],
    };

    _onAlertClick(): void {
        msgbox.alert(t('demo.alertTitle'), t('demo.alertContent')).then(() => {
            this._setResult(t('demo.alertClosed'));
        });
    }

    _onConfirmClick(): void {
        msgbox.confirm(t('demo.confirmTitle'), t('demo.confirmContent')).then((result: any) => {
            const i18n = getI18nManager();
            this._setResult(i18n ? i18n.t('demo.confirmResult', { action: result.action }) : `Confirm: ${result.action}`);
        });
    }

    _onPromptClick(): void {
        msgbox.prompt(t('demo.promptTitle'), t('demo.promptContent')).then((result: any) => {
            const i18n = getI18nManager();
            this._setResult(i18n ? i18n.t('demo.promptResult', { action: result.action, value: result.value ?? '' }) : `Prompt: ${result.action}, ${result.value ?? ''}`);
        });
    }

    _setResult(text: string): void {
        this._resultText = text;
        const el = this.getNodeEl('result');
        if (el) el.textContent = text;
    }
}

export const DIALOG_DEMO: DemoConfig = {
    title: 'Dialog 对话框',
    description: '通过 msgbox 命令式 API 调用 alert/confirm/prompt 三种对话框，适用于重要信息提示、操作确认和数据输入场景',
    sections: [
        {
            label: '命令式 API',
            code: `import { msgbox } from '@qimenjs/component-core/imperative/api';

// Alert — 仅展示信息
msgbox.alert('标题', '内容').then(() => { ... });

// Confirm — 确认操作
msgbox.confirm('标题', '内容').then(result => {
    result.action; // 'confirm' | 'cancel'
});

// Prompt — 输入数据
msgbox.prompt('标题', '内容').then(result => {
    result.action; // 'confirm' | 'cancel'
    result.value;  // 用户输入的值
});`,
            component: DialogInteractiveDemo,
        },
        {
            label: 'DialogComponent 组件式',
            code: `{ type: 'dialog', options: { title: '标题', body: {...}, confirm: true, cancel: true } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__hint',
                children: [
                    {
                        tag: 'p',
                        options: {
                            text: 'DialogComponent 是组件式对话框，支持拖拽、调整大小、自定义 footer 按钮。通过 type: "dialog" 在模板中使用，配合 confirm/cancel/save/close 等 props 配置底部按钮。',
                        },
                    },
                ],
            },
        },
    ],
};
