import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { msgbox } from '@qimenjs/component-core/imperative/api';
import { getI18nManager, t } from '@qimenjs/i18n';
import type { DemoConfig } from './types';

class MsgBoxInteractiveDemo extends Component {
    static type = 'msgbox-interactive-demo';

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-msgbox-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-msgbox-demo__controls',
                    children: [
                        { type: 'button', name: 'alertBtn', options: { text: '@demo.alertBtn' } },
                        { type: 'button', name: 'confirmBtn', options: { text: '@demo.confirmBtn' } },
                        { type: 'button', name: 'promptBtn', options: { text: '@demo.promptBtn' } },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-msgbox-demo__result',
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

export const MSGBOX_DEMO: DemoConfig = {
    title: 'MsgBox 消息框',
    description: '命令式消息框 API，支持 alert/confirm/prompt 三种类型，适用于简单的信息展示、确认操作和数据输入场景',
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
            component: MsgBoxInteractiveDemo,
        },
    ],
};
