/**
 * OverlayAbility — 浮层能力
 *
 * 为浮动组件提供浮层（overlay）操作工具：
 * - _showOverlay / _hideOverlay — 供组件 show/hide 调用的内部方法
 * - repositionOverlay — 重新定位
 * - mountToOverlay / unmountFromOverlay — 直接操作 OverlayRoot
 *
 * 各浮动组件自定义 show/hide 方法，在 show 中读取 anchor 后调用 _showOverlay。
 * _showOverlay/_hideOverlay 自动联动 MaskAbility（如果存在）。
 * mask 管理已拆分到独立的 MaskAbility，通过 mask option 控制。
 */

import type { AbilityDefinition } from '@/composable';
import { OverlayRoot } from '../../overlay/OverlayRoot';
import { positionOverlay, type Placement } from '../../overlay/dispatch/positionOverlay';
import { ZIndexLevel, zIndexManager } from '../../engine';

export const OverlayAbility: AbilityDefinition = {
    get isOpen(): boolean {
        return this.abilityState('OverlayAbility:open', () => false);
    },

    mountToOverlay(el: HTMLElement): void {
        const root = OverlayRoot.getInstance().getRoot();
        if (root) root.appendChild(el);
    },

    unmountFromOverlay(el: HTMLElement): void {
        if (el.parentNode) el.parentNode.removeChild(el);
    },

    _showOverlay(opts?: { anchor?: HTMLElement; placement?: Placement }): void {
        let placement = (opts?.placement ?? this.placement ?? 'bottom') as Placement;
        let align = (this as any).align ?? 'center';

        if (typeof placement === 'string') {
            if (placement.endsWith('-start')) {
                align = 'start';
                placement = placement.replace('-start', '') as Placement;
            } else if (placement.endsWith('-end')) {
                align = 'end';
                placement = placement.replace('-end', '') as Placement;
            }
        }

        const anchor = opts?.anchor ?? this.anchor;
        if (!anchor && placement !== 'center') {
            this.logger?.warn?.('[_showOverlay] called without anchor');
            return;
        }
        if (anchor) {
            this.setAbilityState('OverlayAbility:anchor', anchor);
            this.setData('anchor', anchor, true);
        }
        this.setAbilityState('OverlayAbility:open', true);

        const el = this.el!;
        const persistent = this.persistent;

        if (persistent) {
            const mounted = this.abilityState('OverlayAbility:mounted', () => false);
            if (!mounted) {
                this.mountToOverlay(el);
                this.setAbilityState('OverlayAbility:mounted', true);
                this.onCleanup(() => {
                    if (this.abilityState('OverlayAbility:mounted')) {
                        this.unmountFromOverlay(el);
                    }
                });
            }
            el.style.display = '';
        } else {
            this.mountToOverlay(el);
            el.style.display = '';
            this.onCleanup(() => {
                if (this.abilityState('OverlayAbility:open')) {
                    this.unmountFromOverlay(el);
                }
            });
        }

        const zIndexLevel = this.zIndexLevel ?? ZIndexLevel.dropdown;
        el.style.zIndex = String(zIndexManager.acquire(zIndexLevel));
        el.style.pointerEvents = 'auto';

        if (placement !== 'center' && placement !== 'anchor-center') {
            el.style.position = 'absolute';
        }

        if (anchor) {
            const offset = this.offset ?? 4;
            const actualPlacement = positionOverlay(el, anchor, placement, offset, true, align);
            this.setAbilityState('OverlayAbility:actualPlacement', actualPlacement);
        }

        this.showMask?.();

        this._bindOverlayHandlers();
    },

    _hideOverlay(): void {
        this.setAbilityState('OverlayAbility:open', false);
        const el = this.el!;
        const persistent = this.persistent;

        if (persistent) {
            el.style.display = 'none';
        } else {
            this.unmountFromOverlay(el);
        }

        this.hideMask?.();
    },

    repositionOverlay(anchor?: HTMLElement, placement?: Placement, offset?: number): void {
        const actualAnchor = anchor ?? this.anchor;
        if (!actualAnchor) return;
        this.setAbilityState('OverlayAbility:anchor', actualAnchor);
        positionOverlay(
            this.el!,
            actualAnchor,
            placement ?? this.placement ?? 'bottom',
            offset ?? this.offset ?? 4,
            true
        );
        this.updateMaskPosition?.(actualAnchor);
    },

    _bindOverlayHandlers(): void {
        if (this.abilityState('OverlayAbility:handlersBound')) return;
        this.setAbilityState('OverlayAbility:handlersBound', true);

        const overlayRoot = OverlayRoot.getInstance();
        const closeOnOutsideClick = this.getData('closeOnOutsideClick') !== false;
        const closeOnEscape = this.getData('closeOnEscape') !== false;

        const callback = (event: Event) => {
            if (!this.abilityState('OverlayAbility:open')) return;
            const el = this.el;
            const anchor = this.abilityState('OverlayAbility:anchor');

            if (event instanceof KeyboardEvent) {
                if (closeOnEscape && event.key === 'Escape') {
                    this.hide();
                }
                return;
            }

            if (event instanceof MouseEvent) {
                if (!closeOnOutsideClick) return;
                const inEl = el && el.contains(event.target as Node);
                const inAnchor = anchor && anchor.contains(event.target as Node);
                if (!inEl && !inAnchor) {
                    this.hide();
                }
            }
        };

        overlayRoot.registerOverlay(callback);
        this.onCleanup(() => overlayRoot.unregisterOverlay(callback));

        if (this.getData('closeOnScroll') !== false) {
            const offScroll = this.bind(document, 'scroll', { capture: true });
            this.onCleanup(offScroll);

            this.onCleanup(
                this.on('dom:scroll', (ctx: any) => {
                    if (!this.abilityState('OverlayAbility:open')) return;
                    const event = ctx?.data?.originalEvent as Event;
                    const el = this.el;
                    if (el && event?.target && el.contains(event.target as Node)) return;
                    this.hide();
                })
            );
        }
    },
} satisfies AbilityDefinition;
