import { Component, type TemplateDecl } from '@qimenjs/component-core';
import type { DemoConfig } from './types';
import { TimeRangePickerComponent } from '@/component/form/TimeRangePickerComponent';

class TimeRangePickerInteractiveDemo extends Component {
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

        const picker = new TimeRangePickerComponent({
            showSeconds: true,
            label: '选择时间范围',
        });
        picker.on('timeRangePicker:change', (ctx: any) => {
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
        const h = String(d.getHours()).padStart(2, '0');
        const m = String(d.getMinutes()).padStart(2, '0');
        const s = String(d.getSeconds()).padStart(2, '0');
        return `${h}:${m}:${s}`;
    }

    onBeforeDispose(): void {
        try {
            this._picker?.dispose();
        } catch (e) {
            // ignore
        }
    }
}

export const TIMERANGEPICKER_DEMO: DemoConfig = {
    title: 'TimeRangePicker',
    description: '时间范围选择器，双输入框 + ~ 分隔符，独立时间面板（不含日期），点击 start/end 输入框分别选 start/end',
    sections: [
        {
            label: '交互式完整体验',
            code: `import { TimeRangePickerComponent } from '@/component/form/TimeRangePickerComponent';

const picker = new TimeRangePickerComponent({
    showSeconds: true,
    label: '选择时间范围',
});
picker.on('timeRangePicker:startChange', ({ rangeStart }) => {
    console.log('起始时间:', rangeStart);
});
picker.on('timeRangePicker:endChange', ({ rangeEnd }) => {
    console.log('结束时间:', rangeEnd);
});
picker.on('timeRangePicker:change', ({ rangeStart, rangeEnd }) => {
    console.log('范围:', rangeStart, '~', rangeEnd);
});
container.appendChild(picker.el);`,
            component: TimeRangePickerInteractiveDemo,
        },
        {
            label: '基础时间范围选择',
            code: `{ type: 'time-range-picker', options: { label: '选择时间范围' } }
{ type: 'time-range-picker', options: { showSeconds: false, label: '精确到分钟' } }
// 点击输入框左侧 → 选 start 时间，右侧 → 选 end 时间
// 空状态显示 00:00:00 ~ 00:00:00
// 选完点确认按钮关闭面板`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'time-range-picker', options: { label: '选择时间范围' } },
                    { type: 'time-range-picker', options: { showSeconds: false, label: '精确到分钟' } },
                ],
            },
        },
        {
            label: '默认值（rangeStart/rangeEnd）',
            code: `{ type: 'time-range-picker', options: {
    rangeStart: new Date('2024-01-01T09:00:00'),
    rangeEnd: new Date('2024-01-01T18:00:00'),
    label: '默认 09:00 ~ 18:00',
} }`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'time-range-picker', options: { rangeStart: new Date('2024-01-01T09:00:00'), rangeEnd: new Date('2024-01-01T18:00:00'), label: '默认 09:00 ~ 18:00' } },
                ],
            },
        },
    ],
};
