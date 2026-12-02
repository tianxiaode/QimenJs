import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { TooltipComponent } from '@qimenjs/component-core/tooltip/TooltipComponent';
import { t } from '@qimenjs/i18n';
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
                        text: '@demo.tooltipHint',
                    },
                },
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__targets',
                    children: [
                        {
                            type: 'button',
                            name: 'topBtn',
                            options: { text: '@demo.tooltipHover' },
                        },
                        {
                            type: 'button',
                            name: 'toggleBtn',
                            options: { text: '@demo.tooltipToggle' },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__status',
                    name: 'status',
                    options: { text: '@demo.tooltipStatusHidden' },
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
                text: '@demo.tooltipText',
                anchor: topBtn,
                persistent: false,
            });

            topBtn.addEventListener('mouseenter', () => {
                this._tooltip?.show();
                this._setStatus(t('demo.tooltipStatusVisible'));
            });

            topBtn.addEventListener('mouseleave', () => {
                this._tooltip?.hide();
                this._setStatus(t('demo.tooltipStatusHidden'));
            });
        }
    }

    _onToggleClick(): void {
        if (!this._tooltip) return;
        const isVisible = this._tooltip.abilityState('OverlayAbility:visible');
        if (isVisible) {
            this._tooltip.hide();
            this._setStatus(t('demo.tooltipStatusHidden'));
        } else {
            this._tooltip.show();
            this._setStatus(t('demo.tooltipStatusVisible'));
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
