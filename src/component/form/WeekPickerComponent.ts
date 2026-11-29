/**
 * WeekPickerComponent 周几下拉多选
 *
 * 从 InputComponent 派生，使用模板 + 节点名称事件绑定。
 * 点击输入框 → 下拉显示 WeekPanelComponent。
 * 内部值为数字数组（1=周一 … 7=周日，ISO 8601）。
 *
 * format option 控制对外值格式（getFormValue/setFormValue/事件 payload）：
 * - 'array'（默认）：[1, 3, 5]
 * - 'bitstring'："1010100"（7位字符串，第1位=周一 … 第7位=周日，0/1）
 * - 'number'：位掩码数字，如 84（二进制 1010100）
 * - 'csv'："1,3,5"（逗号分隔字符串）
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
 * new WeekPickerComponent({ label: '选择重复日', format: 'bitstring' })
 * picker.on('weekPicker:change', ({ value }) => { ... }) // value = "1010100"
 * ```
 */

import { InputComponent } from './InputComponent';
import { WeekPanelComponent } from '../date/WeekPanelComponent';
import { InputInfoGroupComponent } from './InputInfoGroupComponent';
import type { TemplateDecl, DomEventsMap } from '@qimenjs/component-core';
import { Definitions } from '@/composable';
import { SYSTEM_EVENTS } from '@/events';
import { resolveI18nValue } from '@/i18n';
import './weekpicker.css';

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
        format: 'array',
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
    _labels: string[] = [];
    _format: string = 'array';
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

        this._format = this.getData('format') ?? 'array';
        this._labels = this.getData('labels') ?? this._getDefaultLabels();
        this._value = this._fromExternalFormat(this.getData('value') ?? []);

        this.systemOn(SYSTEM_EVENTS.I18N_MESSAGES_UPDATE, () => this.onLocaleChange());
        this.systemOn(SYSTEM_EVENTS.I18N_LOCALE_CHANGE, () => this.onLocaleChange());

        this._syncDisplayValue();
        this._applyState();
    }

    onLocaleChange(): void {
        if (!this.getData('labels')) {
            this._labels = this._getDefaultLabels();
            this._syncDisplayValue();
        }
    }

    _getDefaultLabels(): string[] {
        const config = this.i18nConfig();
        const weekdaysShort = config?.weekdaysShort;
        const weekdays = config?.weekdays;
        const source = weekdaysShort ?? weekdays;
        if (source && source.length >= 7) {
            const result: string[] = [];
            for (let day = 1; day <= 7; day++) {
                result.push(source[day % 7]);
            }
            return result;
        }
        return ['一', '二', '三', '四', '五', '六', '日'];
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
        this.emit('weekPicker:change', { value: this._toExternalFormat() });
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
        const labels = this.getData('labels') ?? this._labels;

        const panelCmp = new WeekPanelComponent({
            value: [...this._value],
            rows,
            labels,
        });

        panelCmp.on('change', (ctx: any) => {
            this._value = [...(ctx.data.value ?? [])];
            this._syncDisplayValue();
            this.emit('weekPicker:change', { value: this._toExternalFormat() });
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
            const placeholder = this.getData('placeholder') ?? '@weekPicker.placeholder';
            return resolveI18nValue(placeholder);
        }
        return this._value
            .map((day) => this._labels[day - 1] ?? String(day))
            .join(', ');
    }

    _toExternalFormat(): any {
        const fmt = this._format;
        if (fmt === 'bitstring') {
            let bits = '';
            for (let day = 1; day <= 7; day++) {
                bits += this._value.includes(day) ? '1' : '0';
            }
            return bits;
        }
        if (fmt === 'number') {
            let mask = 0;
            for (const day of this._value) {
                if (day >= 1 && day <= 7) {
                    mask |= (1 << (7 - day));
                }
            }
            return mask;
        }
        if (fmt === 'csv') {
            return this._value.join(',');
        }
        return [...this._value];
    }

    _fromExternalFormat(v: any): number[] {
        if (v == null) return [];
        if (Array.isArray(v)) {
            return v.filter((d: any) => typeof d === 'number' && d >= 1 && d <= 7);
        }
        if (typeof v === 'string') {
            if (/^[01]{7}$/.test(v)) {
                const result: number[] = [];
                for (let i = 0; i < 7; i++) {
                    if (v[i] === '1') result.push(i + 1);
                }
                return result;
            }
            const parts = v.split(',').map((s: string) => parseInt(s.trim())).filter((d: number) => !isNaN(d) && d >= 1 && d <= 7);
            return parts;
        }
        if (typeof v === 'number') {
            const result: number[] = [];
            for (let day = 1; day <= 7; day++) {
                if (v & (1 << (7 - day))) {
                    result.push(day);
                }
            }
            return result;
        }
        return [];
    }

    getEventData(_nodeName: string, _eventName: string, _eventType: string): Record<string, any> {
        return { value: this._toExternalFormat() };
    }

    getFormValue(): any {
        return this._toExternalFormat();
    }

    setFormValue(v: any): void {
        this._value = this._fromExternalFormat(v);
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
