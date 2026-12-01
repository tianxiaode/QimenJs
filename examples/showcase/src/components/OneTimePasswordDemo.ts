import type { DemoConfig } from './types';

export const ONE_TIME_PASSWORD_DEMO: DemoConfig = {
    title: 'OneTimePassword 验证码输入',
    description: 'N位验证码输入组件，支持4/6/8位长度、number/text类型、自动聚焦、disabled/readonly',
    sections: [
        {
            label: '6位验证码（默认）',
            code: `{ type: 'one-time-password', options: { length: 6 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'one-time-password', options: { length: 6 } },
                ],
            },
        },
        {
            label: '4位验证码',
            code: `{ type: 'one-time-password', options: { length: 4 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'one-time-password', options: { length: 4 } },
                ],
            },
        },
        {
            label: '8位验证码',
            code: `{ type: 'one-time-password', options: { length: 8 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'one-time-password', options: { length: 8 } },
                ],
            },
        },
        {
            label: '自动聚焦 (autoFocus)',
            code: `{ type: 'one-time-password', options: { length: 6, autoFocus: true } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'one-time-password', options: { length: 6, autoFocus: true } },
                ],
            },
        },
        {
            label: '禁用状态 (disabled)',
            code: `{ type: 'one-time-password', options: { length: 6, disabled: true } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'one-time-password', options: { length: 6, disabled: true } },
                ],
            },
        },
        {
            label: '文本类型 (type: text)',
            code: `{ type: 'one-time-password', options: { length: 6, type: 'text' } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'one-time-password', options: { length: 6, type: 'text' } },
                ],
            },
        },
    ],
};
