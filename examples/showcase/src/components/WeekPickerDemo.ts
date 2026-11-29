import { Component, type TemplateDecl } from '@qimenjs/component-core';
import type { DemoConfig } from './types';
import { WeekPickerComponent } from '@/component/form/WeekPickerComponent';

class WeekPickerInteractiveDemo extends Component {
    _picker: any = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
            children: [
                {
                    tag: 'div',
                    name: 'pickerContainer',
                    style: { display: 'flex', gap: '8px', alignItems: 'center' },
                },
                {
                    tag: 'div',
                    name: 'valueDisplay',
                    classes: 'q-demo__value-tag',
                    style: { fontSize: '16px', fontWeight: 'bold' },
                    options: { text: '当前值: []' },
                },
            ],
        };
    }

    onAfterInit(): void {
        const container = this.getNodeEl('pickerContainer');
        if (!container) return;

        const picker = new WeekPickerComponent({
            label: '选择重复日',
            format: 'bitstring',
        });
        picker.on('weekPicker:change', (ctx: any) => {
            const value = ctx.data?.value ?? '';
            this.setNodeText(`当前值: ${JSON.stringify(value)}`, 'valueDisplay');
        });
        container.appendChild(picker.el);
        this._picker = picker;
    }

    onBeforeDispose(): void {
        try {
            this._picker?.dispose();
        } catch (e) {
            // ignore
        }
    }
}

export const WEEKPICKER_DEMO: DemoConfig = {
    title: 'WeekPicker',
    description: '周几下拉多选选择器，点击输入框弹出 WeekPanel，支持 format 选项控制对外值格式（array/bitstring/number/csv），避免前后端值转换',
    sections: [
        {
            label: '交互式完整体验（format: bitstring）',
            code: `import { WeekPickerComponent } from '@/component/form/WeekPickerComponent';

const picker = new WeekPickerComponent({ label: '选择重复日', format: 'bitstring' });
picker.on('weekPicker:change', ({ value }) => {
    console.log('选中:', value); // "1010100"
});
container.appendChild(picker.el);`,
            component: WeekPickerInteractiveDemo,
        },
        {
            label: '基础用法',
            code: `{ type: 'week-picker', options: { label: '选择重复日' } }
{ type: 'week-picker', options: { placeholder: '请选择周几' } }
// 默认 format='array'，值为 [1, 3, 5]（ISO 8601 数字数组）`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'week-picker', options: { label: '选择重复日' } },
                    { type: 'week-picker', options: { placeholder: '请选择周几' } },
                ],
            },
        },
        {
            label: '值格式（format）',
            code: `// format='array'（默认）→ [1, 3, 5]
{ type: 'week-picker', options: { format: 'array', value: [1, 3, 5], label: 'array 格式' } }

// format='bitstring' → "1010100"（7位字符串，第1位=周一…第7位=周日）
{ type: 'week-picker', options: { format: 'bitstring', value: '1010100', label: 'bitstring 格式' } }

// format='number' → 84（位掩码数字，二进制 1010100 = 84）
{ type: 'week-picker', options: { format: 'number', value: 84, label: 'number 格式' } }

// format='csv' → "1,3,5"（逗号分隔字符串）
{ type: 'week-picker', options: { format: 'csv', value: '1,3,5', label: 'csv 格式' } }`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'week-picker', options: { format: 'array', value: [1, 3, 5], label: 'array 格式' } },
                    { type: 'week-picker', options: { format: 'bitstring', value: '1010100', label: 'bitstring 格式' } },
                    { type: 'week-picker', options: { format: 'number', value: 84, label: 'number 格式' } },
                    { type: 'week-picker', options: { format: 'csv', value: '1,3,5', label: 'csv 格式' } },
                ],
            },
        },
        {
            label: '分行显示（rows）',
            code: `{ type: 'week-picker', options: { rows: 2, label: '两行显示' } }
{ type: 'week-picker', options: { rows: 4, label: '四行显示' } }`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'week-picker', options: { rows: 2, label: '两行显示' } },
                    { type: 'week-picker', options: { rows: 4, label: '四行显示' } },
                ],
            },
        },
        {
            label: '自定义标签（labels）',
            code: `{ type: 'week-picker', options: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    label: '英文标签',
} }`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'week-picker', options: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], label: '英文标签' } },
                ],
            },
        },
        {
            label: '默认值（value）',
            code: `{ type: 'week-picker', options: {
    value: [1, 2, 3, 4, 5],
    label: '默认工作日',
} }
// value 格式随 format 选项变化：
// array → [1,2,3,4,5] / bitstring → "1111100" / number → 124 / csv → "1,2,3,4,5"`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'week-picker', options: { value: [1, 2, 3, 4, 5], label: '默认工作日' } },
                    { type: 'week-picker', options: { value: [6, 7], label: '默认周末' } },
                ],
            },
        },
    ],
};
