/**
 * RangePickerComponent 日期范围选择器
 *
 * 从 InputComponent 派生，使用双输入框模板 + 节点名称事件绑定。
 * type='date'：日期范围选择（默认）
 * type='datetime'：日期时间范围选择
 *
 * 模板结构：fieldBody 为普通 div，内含 startField / separator / endField / clearBtn
 * 事件绑定：domEvents 用节点名称路径（startField / endField / clearBtn）
 *
 * 交互流程：
 * - 点击 start 输入框 → start 面板；点击 end 输入框 → end 面板
 * - 面板打开时点击另一侧输入框可切换锚点
 * - 选 start 后 end 面板禁止 < start 的日期；选 end 后 start 面板禁止 > end 的日期
 * - clearable 默认 true
 * - type='date' 选完日期自动关闭面板；type='datetime' 需确认按钮
 *
 * 事件：rangePicker:startChange / rangePicker:endChange / rangePicker:change / rangePicker:open / rangePicker:close
 *
 * @example
 * ```ts
 * new RangePickerComponent({ type: 'date', label: '选择日期范围' })
 * picker.on('rangePicker:change', ({ rangeStart, rangeEnd }) => { ... })
 * ```
 */

import { InputComponent } from './InputComponent';
import { DateTimePanelComponent } from '../date/DateTimePanelComponent';
import { InputInfoGroupComponent } from './InputInfoGroupComponent';
import type { TemplateDecl, DomEventsMap } from '@qimenjs/component-core';
import { Definitions } from '@/composable';
import './rangepicker.css';
import {
    createDateTimeValue,
    dateTimeValueToDate,
    fixDateTime,
    type DateTimeValue,
} from '@/utils/date';

const RANGEPICKER_TPL: TemplateDecl = {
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
                { tag: 'input', name: 'startField', classes: 'q-input__field', attributes: { readonly: 'true' } },
                { tag: 'span', name: 'rangeSeparator', classes: 'q-rangepicker__separator', options: { text: '~' } },
                { tag: 'input', name: 'endField', classes: 'q-input__field', attributes: { readonly: 'true' } },
                { tag: 'i', name: 'clearBtn', classes: 'q-icon q-close q-input__clear-btn hidden' },
            ],
        },
        { name: 'infoGroup', type: InputInfoGroupComponent },
    ],
};

const RangePickerComponentDefs: Definitions = {
    options: {
        placeholder: null,
        clearable: true,
        showSeconds: true,
        type: 'date',
        minDate: null,
        maxDate: null,
        rangeStart: null,
        rangeEnd: null,
    },
} as const;

class RangePickerComponent extends InputComponent {
    static type = 'range-picker';

    get tpl(): TemplateDecl {
        return RANGEPICKER_TPL;
    }

    domEvents: DomEventsMap = {
        click: [
            { path: 'startField', handler: 'onStartFieldClick' },
            { path: 'endField', handler: 'onEndFieldClick' },
            { path: 'clearBtn', handler: 'onClearBtnClick' },
        ],
    };

    _startValue: DateTimeValue | null = null;
    _endValue: DateTimeValue | null = null;
    _activeAnchor: 'start' | 'end' = 'start';
    _originalStart: DateTimeValue | null = null;
    _originalEnd: DateTimeValue | null = null;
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
        const hasValue = !!this._startValue || !!this._endValue;
        el.classList.toggle('hidden', !clearable || !hasValue);
    }

    onAfterInit(): void {
        super.onAfterInit();
        this.addCls('q-rangepicker');

        const rangeStart = this.getData('rangeStart');
        const rangeEnd = this.getData('rangeEnd');
        if (rangeStart) {
            this._startValue = createDateTimeValue(new Date(rangeStart));
        }
        if (rangeEnd) {
            this._endValue = createDateTimeValue(new Date(rangeEnd));
        }
        this._originalStart = this._startValue ? { ...this._startValue } : null;
        this._originalEnd = this._endValue ? { ...this._endValue } : null;

        this._activeAnchor = this._startValue ? 'end' : 'start';

        this._syncDisplayValue();
        this._applyState();
    }

    _onShowSecondsOptionChange(_value: boolean): void {
        this._syncDisplayValue();
    }

    _onTypeOptionChange(_value: string): void {
        this._syncDisplayValue();
    }

    onBeforeDispose(): void {
        this._closeDropdown();
        super.onBeforeDispose();
    }

    onStartFieldClick(): void {
        if (this._dropdownOpen) {
            if (this._activeAnchor !== 'start') {
                this._activeAnchor = 'start';
                this._renderPanel();
            }
        } else {
            this._openDropdown('start');
        }
    }

    onEndFieldClick(): void {
        if (this._dropdownOpen) {
            if (this._activeAnchor !== 'end') {
                this._activeAnchor = 'end';
                this._renderPanel();
            }
        } else {
            this._openDropdown('end');
        }
    }

    onClearBtnClick(): void {
        this._startValue = null;
        this._endValue = null;
        this._activeAnchor = 'start';
        this._syncDisplayValue();
        this.emit('rangePicker:change', { rangeStart: null, rangeEnd: null });
        this._toggleClearBtn();
        const startEl = this.getNodeEl('startField') as HTMLInputElement | undefined;
        startEl?.focus();
    }

    _openDropdown(anchor?: 'start' | 'end'): void {
        if (this._dropdownOpen) return;

        this._dropdownOpen = true;
        this._originalStart = this._startValue ? { ...this._startValue } : null;
        this._originalEnd = this._endValue ? { ...this._endValue } : null;

        if (anchor) {
            this._activeAnchor = anchor;
        } else if (!this._startValue) {
            this._activeAnchor = 'start';
        } else if (!this._endValue) {
            this._activeAnchor = 'end';
        } else {
            this._activeAnchor = 'start';
        }

        this.toggleCls('q-rangepicker--open', true);
        this._renderPanel();
        this.emit('rangePicker:open', { anchor: this._activeAnchor });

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
        this.toggleCls('q-rangepicker--open', false);
        document.removeEventListener('click', this._onDocumentClick);

        if (this._panelCmp) {
            this._panelCmp.el?.remove();
            this._panelCmp = null;
        }
        if (this._panelEl) {
            this._panelEl.remove();
            this._panelEl = null;
        }

        this.emit('rangePicker:close', {});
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
        container.className = 'q-rangepicker__dropdown';

        const type = this.getData('type') ?? 'date';
        const panelInitValue = this._activeAnchor === 'start'
            ? this._startValue
            : this._endValue;

        let panelMinDate = this.getData('minDate');
        let panelMaxDate = this.getData('maxDate');

        if (this._activeAnchor === 'end' && this._startValue) {
            panelMinDate = this._startValue;
        }
        if (this._activeAnchor === 'start' && this._endValue) {
            panelMaxDate = this._endValue;
        }

        const panelCmp = new DateTimePanelComponent({
            value: panelInitValue,
            type,
            showPrevField: false,
            showConfirm: type !== 'date',
            showCancel: type !== 'date',
            showSeconds: this.getData('showSeconds') ?? true,
            minDate: panelMinDate,
            maxDate: panelMaxDate,
        });

        if (type === 'date') {
            panelCmp.on('change', (ctx: any) => {
                const selectedValue = fixDateTime(ctx.data.value);
                this._applySelection(selectedValue);
            });
        }
        panelCmp.on('confirm', (ctx: any) => {
            const selectedValue = fixDateTime(ctx.data.value);
            this._applySelection(selectedValue);
            this._closeDropdown();
        });
        panelCmp.on('cancel', () => this._onCancel());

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

    _applySelection(selectedValue: DateTimeValue): void {
        const isStart = this._activeAnchor === 'start';
        if (isStart) {
            this._startValue = selectedValue;
            this._activeAnchor = 'end';
        } else {
            this._endValue = selectedValue;
            this._activeAnchor = 'start';
        }

        this._syncDisplayValue();

        const type = this.getData('type') ?? 'date';
        if (type === 'date') {
            this._closeDropdown();
        }

        const rangeStart = this._startValue ? dateTimeValueToDate(this._startValue) : null;
        const rangeEnd = this._endValue ? dateTimeValueToDate(this._endValue) : null;

        if (isStart) {
            this.emit('rangePicker:startChange', { rangeStart });
        } else {
            this.emit('rangePicker:endChange', { rangeEnd });
        }
        this.emit('rangePicker:change', { rangeStart, rangeEnd });
    }

    _onCancel(): void {
        this._startValue = this._originalStart ? { ...this._originalStart } : null;
        this._endValue = this._originalEnd ? { ...this._originalEnd } : null;
        this._activeAnchor = this._startValue ? 'end' : 'start';
        this._syncDisplayValue();
        this._closeDropdown();
    }

    _syncDisplayValue(): void {
        const type = this.getData('type') ?? 'date';
        const placeholder = this._formatPlaceholder(type);

        const startEl = this.getNodeEl('startField') as HTMLInputElement | undefined;
        const endEl = this.getNodeEl('endField') as HTMLInputElement | undefined;

        if (startEl) {
            startEl.value = this._startValue
                ? this._formatSingleValue(this._startValue, type)
                : placeholder;
        }
        if (endEl) {
            endEl.value = this._endValue
                ? this._formatSingleValue(this._endValue, type)
                : placeholder;
        }

        this._value = this._formatRangeValue(type);
        this._toggleClearBtn();
    }

    _formatPlaceholder(type: string): string {
        const showSeconds = this.getData('showSeconds') ?? true;
        if (type === 'date') return '0000-00-00';
        const time = showSeconds ? '00:00:00' : '00:00';
        return `0000-00-00 ${time}`;
    }

    _formatRangeValue(type: string): string {
        const placeholder = this._formatPlaceholder(type);
        if (!this._startValue && !this._endValue) return `${placeholder} ~ ${placeholder}`;
        if (!this._startValue) return `${placeholder} ~ ${this._formatSingleValue(this._endValue!, type)}`;
        const start = this._formatSingleValue(this._startValue, type);
        if (!this._endValue) return `${start} ~ ${placeholder}`;
        const end = this._formatSingleValue(this._endValue, type);
        return `${start} ~ ${end}`;
    }

    _formatSingleValue(v: DateTimeValue, type: string): string {
        const y = String(v.year).padStart(4, '0');
        const m = String(v.month).padStart(2, '0');
        const d = String(v.day).padStart(2, '0');
        const h = String(v.hour).padStart(2, '0');
        const min = String(v.minute).padStart(2, '0');
        const sec = String(v.second ?? 0).padStart(2, '0');
        const showSeconds = this.getData('showSeconds') ?? true;

        if (type === 'date') {
            return `${y}-${m}-${d}`;
        }
        const time = showSeconds ? `${h}:${min}:${sec}` : `${h}:${min}`;
        return `${y}-${m}-${d} ${time}`;
    }

    getEventData(_nodeName: string, _eventName: string, _eventType: string): Record<string, any> {
        return {
            rangeStart: this._startValue ? dateTimeValueToDate(this._startValue) : null,
            rangeEnd: this._endValue ? dateTimeValueToDate(this._endValue) : null,
        };
    }

    getFormValue(): any {
        return {
            rangeStart: this._startValue ? dateTimeValueToDate(this._startValue) : null,
            rangeEnd: this._endValue ? dateTimeValueToDate(this._endValue) : null,
        };
    }

    setFormValue(v: any): void {
        if (v && v.rangeStart) {
            this._startValue = createDateTimeValue(new Date(v.rangeStart));
        } else {
            this._startValue = null;
        }
        if (v && v.rangeEnd) {
            this._endValue = createDateTimeValue(new Date(v.rangeEnd));
        } else {
            this._endValue = null;
        }
        this._activeAnchor = this._startValue ? 'end' : 'start';
        this._syncDisplayValue();
    }

    formReset(defaultValue?: any): void {
        this.setFormValue(defaultValue ?? { rangeStart: null, rangeEnd: null });
        this.error = '';
    }

    update(props?: Record<string, any>): void {
        super.update(props);

        if (props?.rangeStart !== undefined || props?.rangeEnd !== undefined) {
            this.setFormValue({
                rangeStart: props?.rangeStart ?? null,
                rangeEnd: props?.rangeEnd ?? null,
            });
        }
    }
}

RangePickerComponent.define(RangePickerComponentDefs);

export { RangePickerComponent };
export type RangePickerComponentInstance = InstanceType<typeof RangePickerComponent>;
