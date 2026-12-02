import { Component, type TemplateDecl, type ListenItem, type DomEventsMap } from '@qimenjs/component-core';
import { msgbox } from '@qimenjs/component-core/imperative/api';
import { getI18nManager, t } from '@qimenjs/i18n';
import { DialogComponent } from '@qimenjs/component';
import type { DemoConfig } from './types';

class DialogInteractiveDemo extends Component {
    static type = 'dialog-interactive-demo';

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-dialog-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-dialog-demo__controls',
                    children: [
                        { type: 'button', name: 'alertBtn', options: { text: '@demo.alertBtn' } },
                        { type: 'button', name: 'confirmBtn', options: { text: '@demo.confirmBtn' } },
                        { type: 'button', name: 'promptBtn', options: { text: '@demo.promptBtn' } },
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
        const el = this.getNodeEl('result');
        if (el) el.textContent = text;
    }
}

class DialogComponentDemo extends Component {
    static type = 'dialog-component-demo';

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
                            name: 'openBtn',
                            options: {
                                text: '@demo.openDialog',
                                dialog: {
                                    type: 'dialog',
                                    trigger: 'click',
                                    anchor: 'self',
                                    eventKey: 'compDialog',
                                    options: {
                                        title: '@demo.templateDialogTitle',
                                        body: '@demo.templateDialogBody',
                                        confirm: true,
                                        cancel: true,
                                        width: '400px',
                                    },
                                },
                            },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-dialog-demo__result',
                    name: 'result',
                    options: { text: '@demo.dialogHint' },
                },
            ],
        };
    }

    listens: ListenItem[] = [
        { source: 'compDialog', events: { confirm: '_onDialogConfirm', cancel: '_onDialogCancel', close: '_onDialogClose' } },
    ];

    _onDialogConfirm(): void {
        this._setResult(t('demo.dialogConfirmed'));
        (this.getComponent('openBtn') as any)?.hideDialog();
    }

    _onDialogCancel(): void {
        this._setResult(t('demo.dialogCancelled'));
        (this.getComponent('openBtn') as any)?.hideDialog();
    }

    _onDialogClose(): void {
        (this.getComponent('openBtn') as any)?.hideDialog();
    }

    _setResult(text: string): void {
        const el = this.getNodeEl('result');
        if (el) el.textContent = text;
    }
}

class UserFormDialog extends DialogComponent {
    static type = 'user-form-dialog';

    _form: any = null;

    onAfterInit(): void {
        super.onAfterInit();
        const bodyComp = this.getComponent('body') as any;
        if (bodyComp) {
            this._form = bodyComp.getItem('form');
        }
    }

    validateAndSubmit(): boolean {
        if (this._form && this._form.validateAll()) {
            return true;
        }
        return false;
    }

    get formValues(): Record<string, any> {
        return this._form?.values ?? {};
    }
}

class DialogFormDemo extends Component {
    static type = 'dialog-form-demo';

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
                            name: 'openBtn',
                            options: {
                                text: '@demo.openFormDialog',
                                color: 'primary',
                                dialog: {
                                    type: UserFormDialog,
                                    trigger: 'click',
                                    anchor: 'self',
                                    eventKey: 'formDialog',
                                    options: {
                                        title: '@demo.formDialogTitle',
                                        body: {
                                            type: 'form',
                                            name: 'form',
                                            direction: 'vertical',
                                            gap: '12px',
                                            items: [
                                                { type: 'input', fieldName: 'name', label: '@demo.formName', required: true },
                                                { type: 'input', fieldName: 'email', label: '@demo.formEmail', required: true, validation: { type: 'format', format: 'email' } },
                                            ],
                                        },
                                        confirm: true,
                                        cancel: true,
                                        width: '400px',
                                    },
                                },
                            },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-dialog-demo__result',
                    name: 'result',
                    options: { text: '@demo.formDialogHint' },
                },
            ],
        };
    }

    listens: ListenItem[] = [
        { source: 'formDialog', events: { confirm: '_onFormConfirm', cancel: '_onFormCancel', close: '_onFormClose' } },
    ];

    _onFormConfirm(): void {
        const btn = this.getComponent('openBtn') as any;
        const inst = btn?.abilityState('dialog-instance') as any;
        const dialog = inst?.overlay;
        if (dialog && dialog.validateAndSubmit()) {
            const values = dialog.formValues;
            this._setResult(t('demo.formSubmitSuccess'), JSON.stringify(values, null, 2));
            btn?.hideDialog();
        } else {
            this._setResult(t('demo.formValidationError'), '');
        }
    }

    _onFormCancel(): void {
        this._setResult(t('demo.dialogCancelled'), '');
        (this.getComponent('openBtn') as any)?.hideDialog();
    }

    _onFormClose(): void {
        (this.getComponent('openBtn') as any)?.hideDialog();
    }

    _setResult(title: string, detail: string): void {
        const el = this.getNodeEl('result');
        if (!el) return;
        el.innerHTML = `<div class="q-demo__form-result-title">${title}</div>${detail ? `<pre class="q-demo__form-result-detail">${detail}</pre>` : ''}`;
    }
}

export const DIALOG_DEMO: DemoConfig = {
    title: 'Dialog 对话框',
    description: '通过 msgbox 命令式 API 或 dialog option 声明式创建对话框，支持自动触发、bridges 事件转发、拖拽、调整大小、自定义 footer 按钮、表单验证等场景',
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
            label: 'dialog option 声明式',
            code: `// 在按钮 options 中声明 dialog 配置
// trigger: 'click' + anchor: 'self' → 点击按钮自动打开对话框
// eventKey → 对话框 footer 按钮事件通过 bridges 转发到此 eventKey
// listens → 通过 source: eventKey 监听对话框的 confirm/cancel 事件

{
    type: 'button',
    options: {
        text: '打开对话框',
        dialog: {
            type: 'dialog',
            trigger: 'click',
            anchor: 'self',
            eventKey: 'myDialog',
            options: {
                title: '确认操作',
                body: '确定要执行此操作吗？',
                confirm: true,
                cancel: true,
            },
        },
    },
}

// 父组件通过 listens 监听对话框事件
listens: [{ source: 'myDialog', events: { confirm: 'onConfirm', cancel: 'onCancel' } }]
onConfirm() { this.getComponent('openBtn').hideDialog(); }
onCancel() { this.getComponent('openBtn').hideDialog(); }`,
            component: DialogComponentDemo,
        },
        {
            label: '派生对话框 + 表单验证',
            code: `// 继承 DialogComponent 创建派生对话框
class UserFormDialog extends DialogComponent {
    _form: any = null;

    onAfterInit(): void {
        super.onAfterInit();
        const bodyComp = this.getComponent('body');
        this._form = bodyComp?.getItem('form');
    }

    validateAndSubmit(): boolean {
        return this._form?.validateAll() ?? false;
    }

    get formValues(): Record<string, any> {
        return this._form?.values ?? {};
    }
}

// 在 dialog option 中使用派生对话框类型
// confirm 事件中通过 abilityState('dialog-instance') 获取对话框实例
// 调用 validateAndSubmit() 验证表单，验证失败则保持对话框打开

{
    type: 'button',
    options: {
        text: '打开表单对话框',
        dialog: {
            type: UserFormDialog,
            trigger: 'click',
            anchor: 'self',
            eventKey: 'formDialog',
            options: {
                title: '用户信息',
                body: {
                    type: 'form', name: 'form',
                    items: [
                        { type: 'input', fieldName: 'name', label: '姓名', required: true },
                        { type: 'input', fieldName: 'email', label: '邮箱',
                          required: true, validation: { type: 'format', format: 'email' } },
                    ],
                },
                confirm: true,
                cancel: true,
            },
        },
    },
}`,
            component: DialogFormDemo,
        },
    ],
};
