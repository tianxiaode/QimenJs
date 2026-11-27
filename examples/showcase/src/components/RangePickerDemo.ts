import { Component, type TemplateDecl } from '@qimenjs/component-core';
import type { DemoConfig } from './types';
import { RangePickerComponent } from '@/component/form/RangePickerComponent';

class RangePickerInteractiveDemo extends Component {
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
                    options: { text: '当前值: 未选择' },
                },
            ],
        };
    }

    onAfterInit(): void {
        const container = this.getNodeEl('pickerContainer');
        if (!container) return;

        const picker = new RangePickerComponent({
            type: 'date',
            label: '选择日期范围',
        });
        picker.on('rangePicker:change', (ctx: any) => {
            const { rangeStart, rangeEnd } = ctx.data ?? {};
            if (rangeStart && rangeEnd) {
                const s = this._fmt(rangeStart);
                const e = this._fmt(rangeEnd);
                this.setNodeText(`当前值: ${s} ~ ${e}`, 'valueDisplay');
            } else if (rangeStart) {
                this.setNodeText(`当前值: ${this._fmt(rangeStart)} ~`, 'valueDisplay');
            } else {
                this.setNodeText('当前值: 未选择', 'valueDisplay');
            }
        });
        container.appendChild(picker.el);
        this._picker = picker;
    }

    _fmt(d: Date): string {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    onBeforeDispose(): void {
        try {
            this._picker?.dispose();
        } catch (e) {
            // ignore
        }
    }
}

export const RANGEPICKER_DEMO: DemoConfig = {
    title: 'RangePicker',
    description: '范围选择器，支持日期范围（type=date）和时间范围（type=time），锚点模式两次下拉选择，自动交换',
    sections: [
        {
            label: '交互式完整体验（date）',
            code: `import { RangePickerComponent } from '@/component/form/RangePickerComponent';

const picker = new RangePickerComponent({
    type: 'date',
    label: '选择日期范围',
});
picker.on('rangePicker:change', ({ rangeStart, rangeEnd }) => {
    console.log('范围:', rangeStart, '~', rangeEnd);
});
container.appendChild(picker.el);`,
            component: RangePickerInteractiveDemo,
        },
        {
            label: '日期范围选择（type: "date"，默认）',
            code: `{ type: 'range-picker', options: { type: 'date', label: '选择日期范围' } }
{ type: 'range-picker', options: { type: 'date', placeholder: '请选择日期范围' } }
// type='date' 是默认模式
// 第一次打开面板 → 选择起始日期 → 面板关闭，显示 "起始日期 ~"
// 第二次打开面板 → 选择结束日期 → 面板关闭，显示 "起始日期 ~ 结束日期"
// 如果结束日期早于起始日期，自动交换`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'range-picker', options: { type: 'date', label: '选择日期范围' } },
                    { type: 'range-picker', options: { type: 'date', placeholder: '请选择日期范围' } },
                ],
            },
        },
        {
            label: '时间范围选择（type: "time"）',
            code: `{ type: 'range-picker', options: {
    type: 'time',
    showSeconds: true,
    label: '完整时间范围（带秒）',
} }
{ type: 'range-picker', options: {
    type: 'time',
    showSeconds: false,
    label: '精确到分钟',
} }`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'range-picker', options: { type: 'time', showSeconds: true, label: '完整时间范围（带秒）' } },
                    { type: 'range-picker', options: { type: 'time', showSeconds: false, label: '精确到分钟' } },
                ],
            },
        },
        {
            label: '默认值（rangeStart/rangeEnd）',
            code: `{ type: 'range-picker', options: {
    type: 'date',
    rangeStart: new Date('2024-01-15'),
    rangeEnd: new Date('2024-06-01'),
    label: '默认2024-01-15 ~ 2024-06-01',
} }`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'range-picker', options: { type: 'date', rangeStart: new Date('2024-01-15'), rangeEnd: new Date('2024-06-01'), label: '默认2024-01-15 ~ 2024-06-01' } },
                ],
            },
        },
        {
            label: '可清除（clearable）',
            code: `{ type: 'range-picker', options: {
    type: 'date',
    clearable: true,
    label: '可清除的日期范围',
} }
// clearable: true — 输入框右侧显示清除按钮
// 点击清除按钮重置所有状态`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'range-picker', options: { type: 'date', clearable: true, label: '可清除的日期范围' } },
                ],
            },
        },
        {
            label: '禁止选择范围（minDate/maxDate）',
            code: `{ type: 'range-picker', options: {
    type: 'date',
    minDate: { year: 2026, month: 11, day: 10 },
    maxDate: { year: 2026, month: 11, day: 20 },
    label: '只能选11月10-20日',
} }`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'range-picker', options: { type: 'date', minDate: { year: 2026, month: 11, day: 10 }, maxDate: { year: 2026, month: 11, day: 20 }, label: '只能选11月10-20日' } },
                ],
            },
        },
    ],
};
