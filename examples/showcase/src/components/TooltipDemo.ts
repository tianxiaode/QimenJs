import { Component, type TemplateDecl, type DomEventsMap } from '@qimenjs/component-core';
import { TooltipComponent } from '@qimenjs/component-core/tooltip/TooltipComponent';
import { t } from '@qimenjs/i18n';
import type { DemoConfig } from './types';

// ===== 交互演示（原有） =====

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

// ===== 方向演示 =====

class TooltipDirectionDemo extends Component {
    static type = 'tooltip-direction-demo';

    _tooltips: TooltipComponent[] = [];

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-tooltip-demo__directions',
            children: [
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__hint',
                    options: { text: '@demo.tooltipDirectionHint' },
                },
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__cross',
                    children: [
                        {
                            tag: 'div',
                            classes: 'q-tooltip-demo__cross-row',
                            children: [
                                {
                                    type: 'button',
                                    name: 'topBtn',
                                    options: { text: '@demo.tooltipTopPlacement' },
                                },
                            ],
                        },
                        {
                            tag: 'div',
                            classes: 'q-tooltip-demo__cross-row',
                            children: [
                                {
                                    type: 'button',
                                    name: 'leftBtn',
                                    options: { text: '@demo.tooltipLeftPlacement' },
                                },
                                {
                                    type: 'button',
                                    name: 'rightBtn',
                                    options: { text: '@demo.tooltipRightPlacement' },
                                },
                            ],
                        },
                        {
                            tag: 'div',
                            classes: 'q-tooltip-demo__cross-row',
                            children: [
                                {
                                    type: 'button',
                                    name: 'bottomBtn',
                                    options: { text: '@demo.tooltipBottomPlacement' },
                                },
                            ],
                        },
                    ],
                },
            ],
        };
    }

    onAfterInit(): void {
        const configs: Array<{ name: string; placement: 'top' | 'bottom' | 'left' | 'right'; text: string }> = [
            { name: 'topBtn', placement: 'top', text: '@demo.tooltipTopText' },
            { name: 'bottomBtn', placement: 'bottom', text: '@demo.tooltipBottomText' },
            { name: 'leftBtn', placement: 'left', text: '@demo.tooltipLeftText' },
            { name: 'rightBtn', placement: 'right', text: '@demo.tooltipRightText' },
        ];

        for (const { name, placement, text } of configs) {
            const btn = this.getNodeEl(name);
            if (btn) {
                const tooltip = new TooltipComponent({
                    text,
                    anchor: btn,
                    placement,
                    persistent: false,
                });
                this._tooltips.push(tooltip);

                btn.addEventListener('mouseenter', () => tooltip.show());
                btn.addEventListener('mouseleave', () => tooltip.hide());
            }
        }
    }

    onDestroy(): void {
        for (const tooltip of this._tooltips) {
            tooltip.dispose();
        }
        this._tooltips = [];
    }
}

// ===== 自动翻转演示 =====

class TooltipFlipDemo extends Component {
    static type = 'tooltip-flip-demo';

    _tooltips: TooltipComponent[] = [];

    get tpl(): TemplateDecl {
        return {
            tag: 'div',
            classes: 'q-tooltip-demo__flip',
            children: [
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__hint',
                    options: { text: '@demo.tooltipFlipHint' },
                },
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__flip-area',
                    name: 'flipArea',
                    children: [
                        // 右下角：预设下方 → 自动翻转到上方
                        {
                            tag: 'button',
                            name: 'brBottomBtn',
                            classes: 'q-tooltip-demo__corner-btn',
                            style: { position: 'fixed', bottom: '12px', right: '12px', zIndex: '50' },
                            options: { text: '@demo.tooltipBRBottom' },
                        },
                        // 右下角：预设右侧 → 自动翻转到左侧
                        {
                            tag: 'button',
                            name: 'brRightBtn',
                            classes: 'q-tooltip-demo__corner-btn',
                            style: { position: 'fixed', bottom: '12px', right: '120px', zIndex: '50' },
                            options: { text: '@demo.tooltipBRRight' },
                        },
                        // 右上角：预设上方 → 自动翻转到下方
                        {
                            tag: 'button',
                            name: 'trTopBtn',
                            classes: 'q-tooltip-demo__corner-btn',
                            style: { position: 'fixed', top: '68px', right: '12px', zIndex: '50' },
                            options: { text: '@demo.tooltipTRTop' },
                        },
                        // 右上角：预设右侧 → 自动翻转到左侧
                        {
                            tag: 'button',
                            name: 'trRightBtn',
                            classes: 'q-tooltip-demo__corner-btn',
                            style: { position: 'fixed', top: '68px', right: '120px', zIndex: '50' },
                            options: { text: '@demo.tooltipTRRight' },
                        },
                    ],
                },
                {
                    tag: 'div',
                    classes: 'q-tooltip-demo__hint',
                    options: { text: '@demo.tooltipCornerHint' },
                },
                // 右下角长文本：两个方向都不适合时，Tooltip 约束在视口内
                {
                    tag: 'button',
                    name: 'brLongBtn',
                    classes: 'q-tooltip-demo__corner-btn',
                    style: { position: 'fixed', bottom: '12px', right: '228px', zIndex: '50' },
                    options: { text: '@demo.tooltipBRLong' },
                },
            ],
        };
    }

    onAfterInit(): void {
        const configs: Array<{ name: string; placement: 'top' | 'bottom' | 'left' | 'right'; text: string }> = [
            { name: 'brBottomBtn', placement: 'bottom', text: '@demo.tooltipFlipTextBottom' },
            { name: 'brRightBtn', placement: 'right', text: '@demo.tooltipFlipTextRight' },
            { name: 'trTopBtn', placement: 'top', text: '@demo.tooltipFlipTextTop' },
            { name: 'trRightBtn', placement: 'right', text: '@demo.tooltipFlipTextRight' },
            { name: 'brLongBtn', placement: 'bottom', text: '@demo.tooltipFlipLongText' },
        ];

        for (const { name, placement, text } of configs) {
            const btn = this.getNodeEl(name);
            if (btn) {
                const tooltip = new TooltipComponent({
                    text,
                    anchor: btn,
                    placement,
                    persistent: false,
                });
                this._tooltips.push(tooltip);

                btn.addEventListener('mouseenter', () => tooltip.show());
                btn.addEventListener('mouseleave', () => tooltip.hide());
            }
        }
    }

    onDestroy(): void {
        for (const tooltip of this._tooltips) {
            tooltip.dispose();
        }
        this._tooltips = [];
    }
}

// ===== Demo 配置 =====

export const TOOLTIP_DEMO: DemoConfig = {
    title: 'Tooltip 文字提示',
    description: '悬停或点击时显示提示文字，支持 show/hide 手动控制、placement 方向指定、视口边缘自动翻转',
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
        {
            label: '方向演示',
            code: `import { TooltipComponent } from '@qimenjs/component-core/tooltip/TooltipComponent';

// placement 指定 Tooltip 显示方向
const tooltip = new TooltipComponent({
    text: '提示文字',
    anchor: targetElement,
    placement: 'top',    // 'top' | 'bottom' | 'left' | 'right'
    persistent: false,
});`,
            component: TooltipDirectionDemo,
        },
        {
            label: '自动翻转',
            code: `import { TooltipComponent } from '@qimenjs/component-core/tooltip/TooltipComponent';

// 当预设方向空间不足时，Tooltip 自动翻转到反方向
// 例如：右下角按钮预设 bottom → 自动翻转为 top
const tooltip = new TooltipComponent({
    text: '提示文字',
    anchor: cornerButton,
    placement: 'bottom',  // 预设方向
    persistent: false,
});

// 翻转逻辑（positionOverlay.ts）：
// 1. 尝试预设方向 placement
// 2. 若超出视口 → 尝试反方向 flipPlacement
// 3. 若反方向也超出 → keepInside 约束在视口内
// 4. 返回实际方向 actualPlacement，箭头自动跟随`,
            component: TooltipFlipDemo,
        },
    ],
};
