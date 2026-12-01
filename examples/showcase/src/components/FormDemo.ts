import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import type { DemoConfig } from './types';

class FormDemoInteractive extends Component {
    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-demo__column',
            children: [
                {
                    type: 'form',
                    name: 'form',
                    options: {
                        direction: 'vertical',
                        gap: '16px',
                        items: [
                            { type: 'input', fieldName: 'username', label: '用户名', required: true },
                            { type: 'input', fieldName: 'email', label: '邮箱', required: true, validation: { type: 'format', format: 'email' } },
                            { type: 'number-input', fieldName: 'age', label: '年龄', validation: { type: 'range', min: 0, max: 150 } },
                            { type: 'input', fieldName: 'dept', label: '部门' },
                            { type: 'textarea', fieldName: 'bio', label: '个人简介' },
                            { type: 'switch', fieldName: 'subscribe', label: '订阅通知' },
                        ],
                    },
                },
                {
                    tag: 'div',
                    classes: 'q-demo__row',
                    children: [
                        { type: 'button', name: 'submitBtn', options: { text: '提交', color: 'primary' } },
                        { type: 'button', name: 'resetBtn', options: { text: '重置' } },
                        { type: 'button', name: 'validateBtn', options: { text: '验证' } },
                    ],
                },
                {
                    tag: 'div',
                    name: 'result',
                    classes: 'q-demo__form-result',
                },
            ],
        };
    }

    domEvents: DomEventsMap = {
        click: [
            { path: 'submitBtn', handler: '_onSubmit' },
            { path: 'resetBtn', handler: '_onReset' },
            { path: 'validateBtn', handler: '_onValidate' },
        ],
    };

    _onSubmit(): void {
        const form = this.getComponent('form');
        if (!form) return;
        const valid = form.validateAll();
        if (valid) {
            const values = form.values;
            this._showResult('提交成功', JSON.stringify(values, null, 2));
        } else {
            const errors = form.errors;
            this._showResult('验证失败', JSON.stringify(errors, null, 2));
        }
    }

    _onReset(): void {
        const form = this.getComponent('form');
        if (!form) return;
        form.reset();
        this._showResult('已重置', '');
    }

    _onValidate(): void {
        const form = this.getComponent('form');
        if (!form) return;
        const valid = form.validateAll();
        this._showResult(valid ? '验证通过' : '验证失败', valid ? '所有字段验证通过' : '存在验证错误');
    }

    _showResult(title: string, detail: string): void {
        const el = this.getNodeEl('result');
        if (!el) return;
        el.innerHTML = `<div class="q-demo__form-result-title">${title}</div>${detail ? `<pre class="q-demo__form-result-detail">${detail}</pre>` : ''}`;
    }
}

class FormDemoMultiCol extends Component {
    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-demo__column',
            children: [
                {
                    type: 'form',
                    name: 'form',
                    options: {
                        cols: 2,
                        gap: '16px',
                        labelWidth: '80px',
                        defaultItemOption: { labelPosition: 'left' },
                        items: [
                            { type: 'input', fieldName: 'firstName', label: '名', required: true },
                            { type: 'input', fieldName: 'lastName', label: '姓', required: true },
                            { type: 'input', fieldName: 'email', label: '邮箱', colSpan: 2, required: true, validation: { type: 'format', format: 'email' } },
                            { type: 'input', fieldName: 'phone', label: '电话' },
                            { type: 'input', fieldName: 'city', label: '城市' },
                            { type: 'textarea', fieldName: 'address', label: '详细地址', colSpan: 2 },
                            { type: 'number-input', fieldName: 'age', label: '年龄', validation: { type: 'range', min: 0, max: 150 } },
                            { type: 'input', fieldName: 'occupation', label: '职业' },
                            { type: 'switch', fieldName: 'subscribe', label: '订阅通知', colSpan: 2 },
                        ],
                    },
                },
                {
                    tag: 'div',
                    classes: 'q-demo__row',
                    children: [
                        { type: 'button', name: 'submitBtn', options: { text: '提交', color: 'primary' } },
                        { type: 'button', name: 'resetBtn', options: { text: '重置' } },
                    ],
                },
                {
                    tag: 'div',
                    name: 'result',
                    classes: 'q-demo__form-result',
                },
            ],
        };
    }

    domEvents: DomEventsMap = {
        click: [
            { path: 'submitBtn', handler: '_onSubmit' },
            { path: 'resetBtn', handler: '_onReset' },
        ],
    };

    _onSubmit(): void {
        const form = this.getComponent('form');
        if (!form) return;
        const valid = form.validateAll();
        if (valid) {
            this._showResult('提交成功', JSON.stringify(form.values, null, 2));
        } else {
            this._showResult('验证失败', JSON.stringify(form.errors, null, 2));
        }
    }

    _onReset(): void {
        const form = this.getComponent('form');
        if (!form) return;
        form.reset();
        this._showResult('已重置', '');
    }

    _showResult(title: string, detail: string): void {
        const el = this.getNodeEl('result');
        if (!el) return;
        el.innerHTML = `<div class="q-demo__form-result-title">${title}</div>${detail ? `<pre class="q-demo__form-result-detail">${detail}</pre>` : ''}`;
    }
}

export const FORM_DEMO: DemoConfig = {
    title: 'Form',
    description: '表单容器组件，支持字段配置、验证、提交、重置、数据回填，与 EntityManager 集成',
    sections: [
        {
            label: '综合表单（字段配置 + 验证 + 提交）',
            code: `{ type: 'form', options: {
    direction: 'vertical',
    gap: '16px',
    items: [
        { type: 'input', fieldName: 'username', label: '用户名', required: true },
        { type: 'input', fieldName: 'email', label: '邮箱', required: true,
          validation: { type: 'format', format: 'email' } },
        { type: 'number-input', fieldName: 'age', label: '年龄',
          validation: { type: 'range', min: 0, max: 150 } },
        { type: 'textarea', fieldName: 'bio', label: '个人简介' },
        { type: 'switch', fieldName: 'subscribe', label: '订阅通知' },
    ],
} }
// form.values — 收集所有字段值
// form.errors — 收集所有字段错误
// form.validateAll() — 验证所有字段
// form.submit() — 验证后提交
// form.reset() — 重置所有字段
// form.load(data) — 回填数据`,
            component: FormDemoInteractive,
        },
        {
            label: '多列布局（cols + colSpan 跨列）',
            code: `{ type: 'form', options: {
    cols: 2,
    gap: '16px',
    labelWidth: '80px',
    defaultItemOption: { labelPosition: 'left' },
    items: [
        { type: 'input', fieldName: 'firstName', label: '名', required: true },
        { type: 'input', fieldName: 'lastName', label: '姓', required: true },
        // colSpan: 2 占满整行
        { type: 'input', fieldName: 'email', label: '邮箱',
          colSpan: 2, required: true,
          validation: { type: 'format', format: 'email' } },
        { type: 'input', fieldName: 'phone', label: '电话' },
        { type: 'input', fieldName: 'city', label: '城市' },
        { type: 'textarea', fieldName: 'address', label: '详细地址', colSpan: 2 },
        { type: 'switch', fieldName: 'subscribe', label: '订阅通知', colSpan: 2 },
    ],
} }
// cols: 2 — 两列网格布局
// colSpan: 2 — 该字段占满整行（跨两列）
// labelWidth + defaultItemOption.labelPosition: 'left' — 统一左侧标签宽度`,
            component: FormDemoMultiCol,
        },
    ],
};
