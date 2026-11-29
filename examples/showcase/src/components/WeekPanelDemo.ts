import { Component, type TemplateDecl } from '@qimenjs/component-core';
import type { DemoConfig } from './types';
import { WeekPanelComponent } from '@/component/date/WeekPanelComponent';

class WeekPanelInteractiveDemo extends Component {
    _panel: any = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
            children: [
                {
                    tag: 'div',
                    name: 'panelContainer',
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
        const container = this.getNodeEl('panelContainer');
        if (!container) return;

        const panel = new WeekPanelComponent({
            value: [1, 3, 5],
        });
        panel.on('change', (ctx: any) => {
            const value = ctx.data?.value ?? [];
            this.setNodeText(`当前值: [${value.join(', ')}]`, 'valueDisplay');
        });
        container.appendChild(panel.el);
        this._panel = panel;
    }

    onBeforeDispose(): void {
        try {
            this._panel?.dispose();
        } catch (e) {
            // ignore
        }
    }
}

export const WEEKPANEL_DEMO: DemoConfig = {
    title: 'WeekPanel',
    description: '周几多选面板，值为数字数组（1=周一 … 7=周日，ISO 8601），rows 控制分行（1/2/4/7），labels 自定义显示文字',
    sections: [
        {
            label: '交互式完整体验',
            code: `import { WeekPanelComponent } from '@/component/date/WeekPanelComponent';

const panel = new WeekPanelComponent({ value: [1, 3, 5] });
panel.on('change', ({ value }) => {
    console.log('选中:', value); // [1, 3, 5]
});
container.appendChild(panel.el);`,
            component: WeekPanelInteractiveDemo,
        },
        {
            label: '基础用法（单行 7 列，默认）',
            code: `{ type: 'week-panel', options: { value: [1, 2, 3, 4, 5] } }
// rows=1（默认）：周一到周日一行排列
// value 为数字数组，1=周一 … 7=周日（ISO 8601）`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'week-panel', options: { value: [1, 2, 3, 4, 5] } },
                    { type: 'week-panel', options: { value: [6, 7] } },
                ],
            },
        },
        {
            label: '分行显示（rows: 2 / 4 / 7）',
            code: `{ type: 'week-panel', options: { rows: 2, value: [1, 2, 3, 4] } }
// rows=2：4+3 分两行
// rows=4：2+2+2+1 分四行
// rows=7：每行一个`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'week-panel', options: { rows: 2, value: [1, 2, 3, 4] } },
                    { type: 'week-panel', options: { rows: 4, value: [1, 3, 5, 7] } },
                    { type: 'week-panel', options: { rows: 7, value: [1] } },
                ],
            },
        },
        {
            label: '自定义标签（labels）',
            code: `{ type: 'week-panel', options: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    value: [1, 5],
} }
// labels 自定义显示文字，默认 ['一','二','三','四','五','六','日']
// value 仍为数字数组，与 labels 解耦`,
            template: {
                tag: 'div',
                style: { display: 'flex', flexDirection: 'column', gap: '12px' },
                children: [
                    { type: 'week-panel', options: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], value: [1, 5] } },
                    { type: 'week-panel', options: { labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], value: [6, 7] } },
                ],
            },
        },
    ],
};
