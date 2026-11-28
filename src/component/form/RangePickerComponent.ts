/**
 * RangePickerComponent 日期范围选择器
 *
 * 从 InputComponent 派生，使用双输入框 + 锚点模式。
 * type='date'：日期范围选择（默认）
 * type='datetime'：日期时间范围选择
 *
 * 交互流程：
 * - 两个输入框（start / end），中间以 ~ 分隔
 * - 点击 start 输入框 → start 面板；点击 end 输入框 → end 面板
 * - 面板打开时点击另一侧输入框可切换锚点
 * - 选 start 后 end 面板自动禁止 < start 的日期；选 end 后 start 面板禁止 > end 的日期
 * - clearable 默认 true，清除后解除禁制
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
import { InputFieldComponent } from './InputFieldComponent';
import { Definitions } from '@/composable';
import { FIELD_ITEM_ORDER } from './constants';
import './rangepicker.css';
import {
    createDateTimeValue,
    dateTimeValueToDate,
    fixDateTime,
    type DateTimeValue,
} from '@/utils/date';

const RANGE_START_ACTION = 'range-start';
const RANGE_END_ACTION = 'range-end';
const SEPARATOR_ORDER = FIELD_ITEM_ORDER + 1;
const END_FIELD_ORDER = FIELD_ITEM_ORDER + 2;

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
    _startValue: DateTimeValue | null = null;
    _endValue: DateTimeValue | null = null;
    _activeAnchor: 'start' | 'end' = 'start';
    _originalStart: DateTimeValue | null = null;
    _originalEnd: DateTimeValue | null = null;
    _dropdownOpen: boolean = false;
    _panelEl: HTMLElement | null = null;
    _panelCmp: any = null;
    _onDocumentClick: (e: MouseEvent) => void = () => {};

    _startFieldItem: any = null;
    _endFieldItem: any = null;
    _separatorItem: any = null;

    _initFieldItem(): void {
        const fieldBodyCmp = this._getFieldBody();
        if (!fieldBodyCmp || this._startFieldItem) return;

        fieldBodyCmp.addCls('q-input__wrapper');

        this._startFieldItem = fieldBodyCmp.add(
            { type: InputFieldComponent, action: RANGE_START_ACTION, readonly: true },
            { order: FIELD_ITEM_ORDER }
        );

        this._separatorItem = fieldBodyCmp.add(
            { tag: 'span', classes: 'q-rangepicker__separator' },
            { order: SEPARATOR_ORDER }
        );
        if (this._separatorItem?.el) {
            this._separatorItem.el.textContent = '~';
        }

        this._endFieldItem = fieldBodyCmp.add(
            { type: InputFieldComponent, action: RANGE_END_ACTION, readonly: true },
            { order: END_FIELD_ORDER }
        );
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

    onFieldItemClick(domEvt?: any): void {
        super.onFieldItemClick(domEvt);

        const action = domEvt?.action;
        if (action !== RANGE_START_ACTION && action !== RANGE_END_ACTION) return;

        const anchor = action === RANGE_START_ACTION ? 'start' : 'end';

        if (this._dropdownOpen) {
            if (this._activeAnchor !== anchor) {
                this._activeAnchor = anchor;
                this._renderPanel();
            }
        } else {
            this._openDropdown(anchor);
        }
    }

    onClearBtnClick(): void {
        this._startValue = null;
        this._endValue = null;
        this._activeAnchor = 'start';
        this._syncDisplayValue();
        this.emit('rangePicker:change', { rangeStart: null, rangeEnd: null });
        this._toggleClearBtn();
        this._startFieldItem?.focus();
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

        if (this._startFieldItem) {
            this._startFieldItem.value = this._startValue
                ? this._formatSingleValue(this._startValue, type)
                : placeholder;
        }
        if (this._endFieldItem) {
            this._endFieldItem.value = this._endValue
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

    _toggleClearBtn(): void {
        if (!this._clearBtnItem) return;
        const hasValue = !!this._startValue || !!this._endValue;
        this._clearBtnItem.el.classList.toggle('hidden', !hasValue);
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
