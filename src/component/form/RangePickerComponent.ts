/**
 * RangePickerComponent 范围选择器
 *
 * 从 InputComponent 派生，使用单个输入框 + 两次下拉选择的锚点模式。
 * type='date'：日期范围选择（默认）
 * type='time'：时间范围选择
 *
 * 交互流程：
 * - 第一次打开面板 → 锚点=start → 选值 → 关闭面板，显示 "start ~"
 * - 第二次打开面板 → 锚点=end → 选值 → 关闭面板，显示 "start ~ end"
 * - end 早于 start 时自动交换
 * - 清除按钮重置所有状态
 *
 * 事件：rangePicker:change / rangePicker:open / rangePicker:close
 *
 * @example
 * ```ts
 * new RangePickerComponent({ type: 'date', label: '选择日期范围' })
 * picker.on('rangePicker:change', ({ rangeStart, rangeEnd }) => { ... })
 * ```
 */

import { InputComponent } from './InputComponent';
import { DateTimePanelComponent } from '../date/DateTimePanelComponent';
import { Definitions } from '@/composable';
import { IconComponent } from '../icon/IconComponent';
import { DROPDOWN_ICON_ORDER, FIELD_ACTION } from './constants';
import './rangepicker.css';
import {
    createDateTimeValue,
    dateTimeValueToDate,
    fixDateTime,
    type DateTimeValue,
} from '@/utils/date';

const RangePickerComponentDefs: Definitions = {
    options: {
        placeholder: null,
        clearable: false,
        showSeconds: true,
        type: 'date',
        minDate: null,
        maxDate: null,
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
    _dropdownIconItem: any = null;
    _onDocumentClick: (e: MouseEvent) => void = () => {};

    onAfterInit(): void {
        super.onAfterInit();
        this.addCls('q-rangepicker');

        const fieldItem = this._fieldItem;
        if (fieldItem) {
            fieldItem.inputType = null;
            fieldItem.readonly = true;
        }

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

        this._mountDropdownIcon();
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

    _mountDropdownIcon(): void {
        const fieldBodyCmp = this._getFieldBody();
        if (!fieldBodyCmp || this._dropdownIconItem) return;
        const item = fieldBodyCmp.add({
            type: IconComponent,
            iconCls: 'q-chevron-down',
            action: FIELD_ACTION.DROPDOWN_TOGGLE,
            order: DROPDOWN_ICON_ORDER,
        });
        if (item?.el) {
            item.el.classList.add('q-input__dropdown-icon');
        }
        this._dropdownIconItem = item;
    }

    onFieldItemClick(domEvt?: any): void {
        super.onFieldItemClick(domEvt);
        if (domEvt?.action === FIELD_ACTION.DROPDOWN_TOGGLE) {
            this._openDropdown();
        }
    }

    onClearBtnClick(): void {
        this._startValue = null;
        this._endValue = null;
        this._activeAnchor = 'start';
        this._syncDisplayValue();
        this.emit('rangePicker:change', { rangeStart: null, rangeEnd: null });
        this._toggleClearBtn();
        this._fieldItem?.focus();
    }

    _openDropdown(): void {
        if (this._dropdownOpen) return;

        this._dropdownOpen = true;
        this._originalStart = this._startValue ? { ...this._startValue } : null;
        this._originalEnd = this._endValue ? { ...this._endValue } : null;

        if (!this._startValue) {
            this._activeAnchor = 'start';
        } else if (!this._endValue) {
            this._activeAnchor = 'end';
        } else {
            this._activeAnchor = 'start';
            this._startValue = null;
            this._endValue = null;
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
            : this._endValue ?? this._startValue;

        const panelCmp = new DateTimePanelComponent({
            value: panelInitValue,
            type,
            showPrevField: false,
            showConfirm: type !== 'date',
            showCancel: type !== 'date',
            showSeconds: this.getData('showSeconds') ?? true,
            minDate: this.getData('minDate'),
            maxDate: this.getData('maxDate'),
        });

        panelCmp.on('change', (ctx: any) => {
            const selectedValue = fixDateTime(ctx.data.value);
            this._applySelection(selectedValue);
        });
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
        if (this._activeAnchor === 'start') {
            this._startValue = selectedValue;
            this._activeAnchor = 'end';
            this._endValue = null;
        } else {
            const startMs = this._startValue
                ? new Date(this._startValue.year, this._startValue.month - 1, this._startValue.day).getTime()
                : 0;
            const endMs = new Date(selectedValue.year, selectedValue.month - 1, selectedValue.day).getTime();
            if (this._startValue && endMs < startMs) {
                this._endValue = this._startValue;
                this._startValue = selectedValue;
            } else {
                this._endValue = selectedValue;
            }
            this._activeAnchor = 'start';
        }

        this._syncDisplayValue();

        const type = this.getData('type') ?? 'date';
        if (type === 'date') {
            this._closeDropdown();
        }

        this.emit('rangePicker:change', {
            rangeStart: this._startValue ? dateTimeValueToDate(this._startValue) : null,
            rangeEnd: this._endValue ? dateTimeValueToDate(this._endValue) : null,
        });
    }

    _onCancel(): void {
        this._startValue = this._originalStart ? { ...this._originalStart } : null;
        this._endValue = this._originalEnd ? { ...this._originalEnd } : null;
        this._activeAnchor = this._startValue ? 'end' : 'start';
        this._syncDisplayValue();
        this._closeDropdown();
    }

    _syncDisplayValue(): void {
        const fieldItem = this._fieldItem;
        if (!fieldItem) return;
        const type = this.getData('type') ?? 'date';
        const text = this._formatRangeValue(type);
        fieldItem.value = text;
        this._value = text;
        this._toggleClearBtn();
    }

    _formatRangeValue(type: string): string {
        if (!this._startValue && !this._endValue) return '— ~ —';
        if (!this._startValue) return `— ~ ${this._formatSingleValue(this._endValue!, type)}`;
        const start = this._formatSingleValue(this._startValue, type);
        if (!this._endValue) return `${start} ~ —`;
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
        if (type === 'time') {
            return showSeconds ? `${h}:${min}:${sec}` : `${h}:${min}`;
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
