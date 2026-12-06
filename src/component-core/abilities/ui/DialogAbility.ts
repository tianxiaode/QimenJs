/**
 * DialogAbility — 对话框浮层能力
 *
 * 惰性实例化：showDialog 时才创建 DialogComponent 并挂载到 overlay root，
 * 关闭后自行销毁，不纳入宿主 cleanup。
 *
 * dialog option 是配置对象（FloatDecl 声明形态）：
 * 控制字段（type/trigger/placement/mask/closeOnEscape/closeOnClickOutside）留顶层，
 * 传给子组件的构造参数（title 等）放 options 子对象。
 *
 * 组件类简写 dialog: MyDialog 等价于 { type: MyDialog, trigger: 'click', placement: 'center', mask: true }。
 *
 * trigger 事件在 OptionChange 阶段绑定一次、从不取消（不做规则 diff）：
 * - 规则 owner 为父组件，父组件销毁时统一清理
 * - handler 内检查当前配置 trigger 与触达方式一致才执行（配置变更兜底）
 *
 * @example
 * // 组件 options 中声明
 * dialog: { type: 'MyDialog', trigger: 'click', options: { title: '确认', width: '400px' } }
 *
 * // 运行时操作
 * this.showDialog();
 * this.hideDialog();
 * this.updateDialog({ title: '新标题' });
 */

import type { AbilityDefinition } from '@/composable';
import { OverlayRoot } from '../../overlay/OverlayRoot';
import { ZIndexLevel, zIndexManager } from '../../engine';
import {
    bindFloatTrigger,
    disposeFloatInstance,
    floatTriggerMatches,
    resolveFloatMask,
} from './float-shared';

const TRIGGER_SPEC = {
    stateKey: 'DialogAbility:triggerBound',
    handlerPrefix: 'Dialog',
    defaultTrigger: 'click',
} as const;

/** 对话框浮层能力，提供 show/hide/toggle/update 快捷方法 */
export const DialogAbility: AbilityDefinition = {
    _onDialogOptionChange(value: any, old: any): void {
        if (value === old) return;
        if (value) {
            bindFloatTrigger(this, this._getDialogDecl(), TRIGGER_SPEC);
        } else {
            disposeFloatInstance(this, 'dialog-instance');
        }
    },

    _getDialogDecl(): any {
        const dialog = this.dialog;
        if (!dialog) return null;

        if (typeof dialog === 'function') {
            return {
                type: dialog,
                trigger: 'click',
                placement: 'center',
                mask: true,
                closeOnEscape: true,
                closeOnClickOutside: false,
            };
        }

        return {
            type: undefined,
            trigger: 'click',
            placement: 'center',
            mask: true,
            closeOnEscape: true,
            closeOnClickOutside: false,
            options: undefined,
            ...dialog,
        };
    },

    showDialog(): void {
        if (this._initializing || this._disposing) return;
        const inst = this.abilityState('dialog-instance') as any;
        if (inst) {
            if (inst.overlay._disposing) {
                this.setAbilityState('dialog-instance', undefined);
            } else {
                const el = inst.overlay.el;
                if (el && !el.parentNode) {
                    OverlayRoot.getInstance().getRoot().appendChild(el);
                }
                return;
            }
        }

        const decl = this._getDialogDecl();
        if (!decl) return;

        const OverlayClass =
            typeof decl.type === 'function' ? decl.type : this.resolveComponent(decl.type);
        if (!OverlayClass) return;

        const constr: any = {
            ...(decl.options ?? {}),
            placement: decl.placement,
            closeOnEscape: decl.closeOnEscape,
            closeOnClickOutside: decl.closeOnClickOutside,
        };
        if (decl.eventKey) constr.eventKey = decl.eventKey;
        const mask = resolveFloatMask(decl);
        if (mask) constr.mask = mask;

        const overlay = new OverlayClass(constr);

        this.setAbilityState('dialog-instance', { overlay, decl });

        overlay.ready.then(() => {
            OverlayRoot.getInstance().getRoot().appendChild(overlay.el);
            overlay.zIndex = String(zIndexManager.acquire(ZIndexLevel.modal));
            overlay.showMask?.();
        });
    },

    hideDialog(): void {
        const inst = this.abilityState('dialog-instance') as any;
        if (inst) {
            if (!inst.overlay._disposing) {
                inst.overlay.hideMask?.();
                inst.overlay.dispose();
            }
            this.setAbilityState('dialog-instance', undefined);
        }
    },

    toggleDialog(): void {
        const inst = this.abilityState('dialog-instance') as any;
        if (inst) {
            this.hideDialog();
        } else {
            this.showDialog();
        }
    },

    updateDialog(patch: Record<string, any>): void {
        const cfg = this.dialog;
        if (!cfg) return;
        if (typeof cfg === 'object') {
            this.setData('dialog', {
                ...cfg,
                options: { ...(cfg.options ?? {}), ...patch },
            });
        }
        const inst = this.abilityState('dialog-instance') as any;
        if (inst?.overlay && typeof inst.overlay.update === 'function') {
            inst.overlay.update(patch);
        }
    },

    _onDialogClick(domEvt?: any): void {
        if (this._initializing || this._disposing) return;
        const decl = this._getDialogDecl();
        const matches = floatTriggerMatches(decl, 'click', TRIGGER_SPEC.defaultTrigger);
        if (!matches) return;
        this.toggleDialog();
    },
} satisfies AbilityDefinition;
