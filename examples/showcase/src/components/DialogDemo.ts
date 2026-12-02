import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { msgbox } from '@qimenjs/component-core/imperative/api';
import { OverlayRoot } from '@qimenjs/component-core';
import { getI18nManager, t } from '@qimenjs/i18n';
import { DialogComponent } from '@qimenjs/component';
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

class DialogComponentDemo extends Component {
    static type = 'dialog-component-demo';

    _dialog: DialogComponent | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-dialog-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-dialog-demo__controls',
                    children: [
                        { type: 'button', name: 'openBtn', options: { text: '@demo.openDialog' } },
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

    domEvents: DomEventsMap = {
        click: [{ path: 'openBtn', handler: '_onOpenClick' }],
    };

    _onOpenClick(): void {
        if (this._dialog) return;

        const i18n = getI18nManager();
        const title = i18n ? i18n.t('demo.templateDialogTitle') : '确认操作';
        const bodyText = i18n ? i18n.t('demo.templateDialogBody') : '确定要执行此操作吗？';

        this._dialog = new DialogComponent({
            title,
            body: bodyText,
            confirm: true,
            cancel: true,
            width: '400px',
            mask: true,
        });

        this._dialog.on('confirm', () => {
            this._setResult(i18n ? i18n.t('demo.dialogConfirmed') : '已确认');
            this._closeDialog();
        });

        this._dialog.on('cancel', () => {
            this._setResult(i18n ? i18n.t('demo.dialogCancelled') : '已取消');
            this._closeDialog();
        });

        const root = OverlayRoot.getInstance().getRoot();
        const el = this._dialog.el;
        if (el) {
            root.appendChild(el);
            el.style.zIndex = '2000';
            el.style.pointerEvents = 'auto';
        }
        this._dialog.showMask();
    }

    _closeDialog(): void {
        this._dialog?.dispose();
        this._dialog = null;
    }

    _setResult(text: string): void {
        const el = this.getNodeEl('result');
        if (el) el.textContent = text;
    }

    onDestroy(): void {
        this._closeDialog();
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

    _dialog: UserFormDialog | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-dialog-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-dialog-demo__controls',
                    children: [
                        { type: 'button', name: 'openBtn', options: { text: '@demo.openFormDialog', color: 'primary' } },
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

    domEvents: DomEventsMap = {
        click: [{ path: 'openBtn', handler: '_onOpenClick' }],
    };

    _onOpenClick(): void {
        if (this._dialog) return;

        const i18n = getI18nManager();
        const title = i18n ? i18n.t('demo.formDialogTitle') : '用户信息';
        const nameLabel = i18n ? i18n.t('demo.formName') : '姓名';
        const emailLabel = i18n ? i18n.t('demo.formEmail') : '邮箱';

        this._dialog = new UserFormDialog({
            title,
            body: {
                type: 'form',
                name: 'form',
                direction: 'vertical',
                gap: '12px',
                items: [
                    { type: 'input', fieldName: 'name', label: nameLabel, required: true },
                    { type: 'input', fieldName: 'email', label: emailLabel, required: true, validation: { type: 'format', format: 'email' } },
                ],
            },
            confirm: true,
            cancel: true,
            width: '400px',
            mask: true,
        });

        this._dialog.on('confirm', () => {
            if (this._dialog?.validateAndSubmit()) {
                const values = this._dialog.formValues;
                const successMsg = i18n ? i18n.t('demo.formSubmitSuccess') : '提交成功';
                this._setResult(successMsg, JSON.stringify(values, null, 2));
                this._closeDialog();
            } else {
                const errorMsg = i18n ? i18n.t('demo.formValidationError') : '验证失败，请检查输入';
                this._setResult(errorMsg, '');
            }
        });

        this._dialog.on('cancel', () => {
            const cancelMsg = i18n ? i18n.t('demo.dialogCancelled') : '已取消';
            this._setResult(cancelMsg, '');
            this._closeDialog();
        });

        const root = OverlayRoot.getInstance().getRoot();
        const el = this._dialog.el;
        if (el) {
            root.appendChild(el);
            el.style.zIndex = '2000';
            el.style.pointerEvents = 'auto';
        }
        this._dialog.showMask();
    }

    _closeDialog(): void {
        this._dialog?.dispose();
        this._dialog = null;
    }

    _setResult(title: string, detail: string): void {
        const el = this.getNodeEl('result');
        if (!el) return;
        el.innerHTML = `<div class="q-demo__form-result-title">${title}</div>${detail ? `<pre class="q-demo__form-result-detail">${detail}</pre>` : ''}`;
    }

    onDestroy(): void {
        this._closeDialog();
    }
}

export const DIALOG_DEMO: DemoConfig = {
    title: 'Dialog 对话框',
    description: '通过 msgbox 命令式 API 或 DialogComponent 组件式创建对话框，支持拖拽、调整大小、自定义 footer 按钮、表单验证等场景',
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
            code: `import { DialogComponent } from '@qimenjs/component';
import { OverlayRoot } from '@qimenjs/component-core';

// 创建对话框实例
const dialog = new DialogComponent({
    title: '确认操作',
    body: '确定要执行此操作吗？',
    confirm: true,       // 启用确认按钮
    cancel: true,        // 启用取消按钮
    width: '400px',
});

// 监听 footer 按钮事件
dialog.on('confirm', () => { ... });
dialog.on('cancel', () => { ... });

// 挂载到 OverlayRoot 显示
OverlayRoot.getInstance().getRoot().appendChild(dialog.el);
dialog.el.style.zIndex = '2000';
dialog.el.style.pointerEvents = 'auto';

// 关闭并销毁
dialog.dispose();`,
            component: DialogComponentDemo,
        },
        {
            label: '派生对话框 + 表单验证',
            code: `import { DialogComponent } from '@qimenjs/component';

// 继承 DialogComponent 创建派生对话框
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

// 创建派生对话框实例
const dialog = new UserFormDialog({
    title: '用户信息',
    body: {
        type: 'form',
        name: 'form',
        direction: 'vertical',
        items: [
            { type: 'input', fieldName: 'name', label: '姓名', required: true },
            { type: 'input', fieldName: 'email', label: '邮箱',
              required: true, validation: { type: 'format', format: 'email' } },
        ],
    },
    confirm: true,
    cancel: true,
});

dialog.on('confirm', () => {
    if (dialog.validateAndSubmit()) {
        const values = dialog.formValues;
        dialog.dispose();
    }
    // 验证失败则保持对话框打开
});`,
            component: DialogFormDemo,
        },
    ],
};
