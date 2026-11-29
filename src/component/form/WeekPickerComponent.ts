/**
 * WeekPickerComponent 周几下拉多选
 *
 * 从 InputComponent 派生，使用模板 + 节点名称事件绑定。
 * 点击输入框 → 下拉显示 WeekPanelComponent。
 * 值为数字数组（1=周一 … 7=周日，ISO 8601）。
 *
 * 模板结构：fieldBody 为普通 div，内含 field(input) + clearBtn
 * 事件绑定：domEvents 用节点名称路径（field / clearBtn）
 *
 * 交互流程：
 * - 点击输入框 → 打开下拉面板
 * - 面板中点击周几格子 → 切换选中/取消，输入框实时更新显示
 * - 点击外部 → 关闭下拉
 * - clearable 默认 true
 *
 * 事件：weekPicker:change / weekPicker:open / weekPicker:close
 *
 * @example
 * ```ts
 * new WeekPickerComponent({ label: '选择重复日' })
 * picker.on('weekPicker:change', ({ value }) => { ... })
 * ```
 */

import { InputComponent } from './InputComponent';
import { WeekPanelComponent } from '../date/WeekPanelComponent';
import { InputInfoGroupComponent } from './InputInfoGroupComponent';
import type { TemplateDecl, DomEventsMap } from '@qimenjs/component-core';
import { Definitions } from '@/composable';
import './weekpicker.css';

const DEFAULT_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

const WEEKPICKER_TPL: TemplateDecl = {
    tag: 'div',
    classes: 'q-formfield',
    children: [
        {
            tag: 'div',
            name: 'labelGroup',
            classes: 'q-formfield__label-group hidden',
            children: [
                { tag: 'label', name: 'label', classes: 'q-formfield__label' },
                { tag: 'span', name: 'requiredMark', classes: 'q-formfield__required-mark hidden' },
                { tag: 'span', name: 'separator', classes: 'q-formfield__separator' },
            ],
        },
        {
            tag: 'div',
            name: 'fieldBody',
            classes: 'q-formfield__wrapper q-input__wrapper',
            children: [
                { tag: 'input', name: 'field', classes: 'q-input__field', attributes: { readonly: 'true' } },
                { tag: 'i', name: 'clearBtn', classes: 'q-icon q-close q-input__clear-btn hidden' },
            ],
        },
        { name: 'infoGroup', type: InputInfoGroupComponent },
    ],
};

const WeekPickerComponentDefs: Definitions = {
    options: {
        placeholder: null,
        clearable: true,
        rows: 1,
        labels: null,
        value: [],
    },
} as const;

class WeekPickerComponent extends InputComponent {
    static type = 'week-picker';

    get tpl(): TemplateDecl {
        return WEEKPICKER_TPL;
    }

    domEvents: DomEventsMap = {
        click: [
            { path: 'field', handler: 'onFieldClick' },
            { path: 'clearBtn', handler: 'onClearBtnClick' },
        ],
    };

    _value: number[] = [];
    _labels: string[] = DEFAULT_LABELS;
    _dropdownOpen: boolean = false;
    _panelEl: HTMLElement | null = null;
    _panelCmp: any = null;
    _onDocumentClick: (e: MouseEvent) => void = () => {};

    _initFieldItem(): void {}

    _initClearBtn(): void {}

    _removeClearBtn(): void {
        const el = this.getNodeEl('clearBtn');
        if (el) el.classList.add('hidden');
    }

    _toggleClearBtn(): void {
        const el = this.getNodeEl('clearBtn');
        if (!el) return;
        const clearable = this.getData('clearable') ?? true;
        const hasValue = this._value.length > 0;
        el.classList.toggle('hidden', !clearable || !hasValue);
    }

    onAfterInit(): void {
        super.onAfterInit();
        this.addCls('q-weekpicker');

        this._value = [...(this.getData('value') ?? [])];
        this._labels = this.getData('labels') ?? DEFAULT_LABELS;

        this._syncDisplayValue();
        this._applyState();
    }

    onBeforeDispose(): void {
        this._closeDropdown();
        super.onBeforeDispose();
    }

    onFieldClick(): void {
        if (this._dropdownOpen) {
            this._closeDropdown();
        } else {
            this._openDropdown();
        }
    }

    onClearBtnClick(): void {
        this._value = [];
        this._syncDisplayValue();
        this.emit('weekPicker:change', { value: [] });
        this._toggleClearBtn();
        const fieldEl = this.getNodeEl('field') as HTMLInputElement | undefined;
        fieldEl?.focus();
    }

    _openDropdown(): void {
        if (this._dropdownOpen) return;

        this._dropdownOpen = true;
        this.toggleCls('q-weekpicker--open', true);
        this._renderPanel();
        this.emit('weekPicker:open', {});

        this._onDocumentClick = (e: MouseEvent): void => {
            const el = this.el;
            if (el && !el.contains(e.target as Node)) {
                this._closeDropdown();
            }
        };
        setTimeout(() => {
            document.addEventListener('click', this._onDocumentClick);
        }, 0);
    }

    _closeDropdown(): void {
        if (!this._dropdownOpen) return;
        this._dropdownOpen = false;
        this.toggleCls('q-weekpicker--open', false);
        document.removeEventListener('click', this._onDocumentClick);

        if (this._panelCmp) {
            this._panelCmp.el?.remove();
            this._panelCmp = null;
        }
        if (this._panelEl) {
            this._panelEl.remove();
            this._panelEl = null;
        }

        this.emit('weekPicker:close', {});
    }

    _renderPanel(): void {
        if (this._panelCmp) {
            this._panelCmp.el?.remove();
            this._panelCmp = null;
        }
        if (this._panelEl) {
            this._panelEl.remove();
            this._panelEl = null;
        }

        const container = document.createElement('div');
        container.className = 'q-weekpicker__dropdown';

        const rows = this.getData('rows') ?? 1;
        const labels = this.getData('labels');

        const panelCmp = new WeekPanelComponent({
            value: [...this._value],
            rows,
            ...(labels ? { labels } : {}),
        });

        panelCmp.on('change', (ctx: any) => {
            this._value = [...(ctx.data.value ?? [])];
            this._syncDisplayValue();
            this.emit('weekPicker:change', { value: [...this._value] });
        });

        if (panelCmp.el) {
            container.appendChild(panelCmp.el);
        }
        this._panelEl = container;
        this._panelCmp = panelCmp;

        const wrapperEl = this.getNodeEl('fieldBody');
        if (wrapperEl) {
            wrapperEl.appendChild(container);
        }
    }

    _syncDisplayValue(): void {
        const fieldEl = this.getNodeEl('field') as HTMLInputElement | undefined;
        if (fieldEl) {
            fieldEl.value = this._formatDisplayValue();
        }
        this._value_str = this._formatDisplayValue();
        this._toggleClearBtn();
    }

    _formatDisplayValue(): string {
        if (this._value.length === 0) {
            return this.getData('placeholder') ?? '选择周几';
        }
        return this._value
            .map((day) => this._labels[day - 1] ?? String(day))
            .join(', ');
    }

    getEventData(_nodeName: string, _eventName: string, _eventType: string): Record<string, any> {
        return { value: [...this._value] };
    }

    getFormValue(): any {
        return [...this._value];
    }

    setFormValue(v: any): void {
        if (Array.isArray(v)) {
            this._value = [...v];
        } else {
            this._value = [];
        }
        this._syncDisplayValue();
    }

    formReset(defaultValue?: any): void {
        this.setFormValue(defaultValue ?? []);
        this.error = '';
    }

    update(props?: Record<string, any>): void {
        super.update(props);
        if (props?.value !== undefined) {
            this.setFormValue(props.value);
        }
    }
}

WeekPickerComponent.define(WeekPickerComponentDefs);

export { WeekPickerComponent };
export type WeekPickerComponentInstance = InstanceType<typeof WeekPickerComponent>;
