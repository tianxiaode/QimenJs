import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { msgbox } from '@qimenjs/component-core/imperative/api';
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
                            tag: 'button',
                            name: 'alertBtn',
                            classes: 'q-dialog-demo__btn',
                            options: { text: 'Alert 弹窗' },
                        },
                        {
                            tag: 'button',
                            name: 'confirmBtn',
                            classes: 'q-dialog-demo__btn',
                            options: { text: 'Confirm 确认框' },
                        },
                        {
                            tag: 'button',
                            name: 'promptBtn',
                            classes: 'q-dialog-demo__btn',
                            options: { text: 'Prompt 输入框' },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-dialog-demo__result',
                    name: 'result',
                    options: { text: '点击按钮试试弹窗效果' },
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
        msgbox.alert('提示', '这是一个 Alert 弹窗，用于展示重要信息。').then(() => {
            this._setResult('Alert 弹窗已关闭');
        });
    }

    _onConfirmClick(): void {
        msgbox.confirm('确认操作', '确定要执行此操作吗？').then((result: any) => {
            this._setResult(`Confirm 结果: ${result.action}`);
        });
    }

    _onPromptClick(): void {
        msgbox.prompt('请输入', '请输入你的名字：').then((result: any) => {
            this._setResult(`Prompt 结果: action=${result.action}, value=${result.value ?? ''}`);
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
