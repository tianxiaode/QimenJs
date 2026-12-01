import type { DemoConfig } from './types';

export const RATING_DEMO: DemoConfig = {
    title: 'Rating 评分',
    description: '星级评分组件，支持半星、只读、自定义最大星数、disabled 状态',
    sections: [
        {
            label: '基础评分（默认5星）',
            code: `{ type: 'rating', options: { value: 3 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'rating', options: { value: 3 } },
                ],
            },
        },
        {
            label: '不同评分值对比',
            code: `{ type: 'rating', options: { value: 1 | 2 | 3 | 4 | 5 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__col',
                style: { gap: '12px' },
                children: [
                    { type: 'rating', options: { value: 1 } },
                    { type: 'rating', options: { value: 2 } },
                    { type: 'rating', options: { value: 3 } },
                    { type: 'rating', options: { value: 4 } },
                    { type: 'rating', options: { value: 5 } },
                ],
            },
        },
        {
            label: '半星评分 (allowHalf)',
            code: `{ type: 'rating', options: { value: 2.5, allowHalf: true } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__col',
                style: { gap: '12px' },
                children: [
                    { type: 'rating', options: { value: 0.5, allowHalf: true } },
                    { type: 'rating', options: { value: 1.5, allowHalf: true } },
                    { type: 'rating', options: { value: 2.5, allowHalf: true } },
                    { type: 'rating', options: { value: 3.5, allowHalf: true } },
                    { type: 'rating', options: { value: 4.5, allowHalf: true } },
                ],
            },
        },
        {
            label: '只读模式 (readonly)',
            code: `{ type: 'rating', options: { value: 4, readonly: true } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'rating', options: { value: 4, readonly: true } },
                ],
            },
        },
        {
            label: '禁用模式 (disabled)',
            code: `{ type: 'rating', options: { value: 2, disabled: true } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'rating', options: { value: 2, disabled: true } },
                ],
            },
        },
        {
            label: '自定义最大星数 (max: 10)',
            code: `{ type: 'rating', options: { value: 7, max: 10 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    { type: 'rating', options: { value: 7, max: 10 } },
                ],
            },
        },
    ],
};
