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
        });
        picker.on('weekPicker:change', (ctx: any) => {
            const value = ctx.data?.value ?? [];
            this.setNodeText(`当前值: [${value.join(', ')}]`, 'valueDisplay');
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
    description: '周几下拉多选选择器，点击输入框弹出 WeekPanel，值为数字数组（1=周一 … 7=周日，ISO 8601），支持 rows/labels/clearable',
    sections: [
        {
            label: '交互式完整体验',
            code: `import { WeekPickerComponent } from '@/component/form/WeekPickerComponent';

const picker = new WeekPickerComponent({ label: '选择重复日' });
picker.on('weekPicker:change', ({ value }) => {
    console.log('选中:', value); // [1, 3, 5]
});
picker.on('weekPicker:open', () => { console.log('打开'); });
picker.on('weekPicker:close', () => { console.log('关闭'); });
container.appendChild(picker.el);`,
            component: WeekPickerInteractiveDemo,
        },
        {
            label: '基础用法',
            code: `{ type: 'week-picker', options: { label: '选择重复日' } }
{ type: 'week-picker', options: { placeholder: '请选择周几' } }
// 点击输入框 → 下拉显示 WeekPanel
// 点击周几格子 → 切换选中/取消，输入框实时更新
// 点击外部 → 关闭下拉`,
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
            label: '分行显示（rows）',
            code: `{ type: 'week-picker', options: { rows: 2, label: '两行显示' } }
{ type: 'week-picker', options: { rows: 4, label: '四行显示' } }
// rows 传递给内部 WeekPanel，控制下拉面板中周几的排列方式`,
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
// value 为数字数组，1=周一 … 7=周日（ISO 8601）`,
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
