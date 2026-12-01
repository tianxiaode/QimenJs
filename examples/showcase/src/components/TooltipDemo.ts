import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { TooltipComponent } from '@qimenjs/component-core/tooltip/TooltipComponent';
import type { DemoConfig } from './types';

class TooltipInteractiveDemo extends Component {
    static type = 'tooltip-interactive-demo';

    _tooltip: TooltipComponent | null = null;

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-tooltip-demo',
            children: [
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__hint',
                    options: {
                        text: '将鼠标悬停在下方按钮上，会显示 Tooltip 提示。点击按钮也可以手动控制 Tooltip 的显示和隐藏。',
                    },
                },
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__targets',
                    children: [
                        {
                            tag: 'button',
                            name: 'topBtn',
                            classes: 'q-tooltip-demo__btn',
                            options: { text: '悬停查看 Tooltip' },
                        },
                        {
                            tag: 'button',
                            name: 'toggleBtn',
                            classes: 'q-tooltip-demo__btn',
                            options: { text: '点击切换 Tooltip' },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__status',
                    name: 'status',
                    options: { text: 'Tooltip 状态: 未显示' },
                },
            ],
        };
    }

    domEvents: DomEventsMap = {
        click: [{ path: 'toggleBtn', handler: '_onToggleClick' }],
    };

    onAfterInit(): void {
        const topBtn = this.getNodeEl('topBtn');
        if (topBtn) {
            this._tooltip = new TooltipComponent({
                text: '这是一个 Tooltip 提示文本',
                anchor: topBtn,
                persistent: false,
            });

            topBtn.addEventListener('mouseenter', () => {
                this._tooltip?.show();
                this._setStatus('Tooltip 状态: 显示中');
            });

            topBtn.addEventListener('mouseleave', () => {
                this._tooltip?.hide();
                this._setStatus('Tooltip 状态: 未显示');
            });
        }
    }

    _onToggleClick(): void {
        if (!this._tooltip) return;
        const isVisible = this._tooltip.abilityState('OverlayAbility:visible');
        if (isVisible) {
            this._tooltip.hide();
            this._setStatus('Tooltip 状态: 未显示');
        } else {
            this._tooltip.show();
            this._setStatus('Tooltip 状态: 显示中');
        }
    }

    _setStatus(text: string): void {
        const el = this.getNodeEl('status');
        if (el) el.textContent = text;
    }

    onDestroy(): void {
        this._tooltip?.dispose();
        this._tooltip = null;
    }
}

export const TOOLTIP_DEMO: DemoConfig = {
    title: 'Tooltip 文字提示',
    description: '悬停或点击时显示提示文字，支持 show/hide 手动控制、anchor 锚点定位、OverlayAbility 浮层定位',
    sections: [
        {
            label: '交互演示',
            code: `import { TooltipComponent } from '@qimenjs/component-core/tooltip/TooltipComponent';

const tooltip = new TooltipComponent({
    text: '提示文字',
    anchor: targetElement,
    persistent: false,
});

// 鼠标悬停时显示
target.addEventListener('mouseenter', () => tooltip.show());
target.addEventListener('mouseleave', () => tooltip.hide());

// 手动切换
tooltip.show();
tooltip.hide();`,
            component: TooltipInteractiveDemo,
        },
    ],
};
