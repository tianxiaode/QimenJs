/**
 * TimeRangePickerComponent 时间范围选择器
 *
 * 从 InputComponent 派生，使用单个输入框 + 锚点模式。
 * 使用独立的 TimePanelComponent（不含日期部分）。
 *
 * 交互流程：
 * - 输入框分为左右两个区域（以 ~ 分隔），点击左侧选 start，右侧选 end
 * - 空状态显示占位格式（00:00 ~ 00:00）
 * - 选完 start 或 end 后需点确认按钮关闭面板
 * - clearable 默认 true
 *
 * 事件：timeRangePicker:change / timeRangePicker:open / timeRangePicker:close
 *
 * @example
 * ```ts
 * new TimeRangePickerComponent({ label: '选择时间范围' })
 * picker.on('timeRangePicker:change', ({ rangeStart, rangeEnd }) => { ... })
 * ```
 */

import { InputComponent } from './InputComponent';
import { TimePanelComponent } from '../date/TimePanelComponent';
import { Definitions } from '@/composable';
import './timerangepicker.css';
import {
    createDateTimeValue,
    dateTimeValueToDate,
    type DateTimeValue,
} from '@/utils/date';

const TimeRangePickerComponentDefs: Definitions = {
    options: {
        placeholder: null,
        clearable: true,
        showSeconds: true,
    },
} as const;

class TimeRangePickerComponent extends InputComponent {
    static type = 'time-range-picker';
    _startValue: DateTimeValue | null = null;
    _endValue: DateTimeValue | null = null;
    _activeAnchor: 'start' | 'end' = 'start';
    _originalStart: DateTimeValue | null = null;
    _originalEnd: DateTimeValue | null = null;
    _dropdownOpen: boolean = false;
    _panelEl: HTMLElement | null = null;
    _panelCmp: any = null;
    _onDocumentClick: (e: MouseEvent) => void = () => {};

    onAfterInit(): void {
        super.onAfterInit();
        this.addCls('q-timerangepicker');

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

        this._syncDisplayValue();
        this._applyState();
    }

    _onShowSecondsOptionChange(_value: boolean): void {
        this._syncDisplayValue();
    }

    onBeforeDispose(): void {
        this._closeDropdown();
        super.onBeforeDispose();
    }

    onFieldItemClick(domEvt?: any): void {
        super.onFieldItemClick(domEvt);
        if (this._dropdownOpen) return;

        const inputEl = this._fieldItem?.el;
        if (!inputEl || !domEvt?.data?.originalEvent) {
            this._openDropdown();
            return;
        }

        const rect = inputEl.getBoundingClientRect();
        const clickX = (domEvt.data.originalEvent as MouseEvent).clientX - rect.left;
        const anchor = clickX < rect.width / 2 ? 'start' : 'end';
        this._openDropdown(anchor);
    }

    onClearBtnClick(): void {
        this._startValue = null;
        this._endValue = null;
        this._activeAnchor = 'start';
        this._syncDisplayValue();
        this.emit('timeRangePicker:change', { rangeStart: null, rangeEnd: null });
        this._toggleClearBtn();
        this._fieldItem?.focus();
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
            this._startValue = null;
            this._endValue = null;
        }

        this.toggleCls('q-timerangepicker--open', true);
        this._renderPanel();
        this.emit('timeRangePicker:open', { anchor: this._activeAnchor });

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
        this.toggleCls('q-timerangepicker--open', false);
        document.removeEventListener('click', this._onDocumentClick);

        if (this._panelCmp) {
            this._panelCmp.el?.remove();
            this._panelCmp = null;
        }
        if (this._panelEl) {
            this._panelEl.remove();
            this._panelEl = null;
        }

        this.emit('timeRangePicker:close', {});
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
        container.className = 'q-timerangepicker__dropdown';

        const panelInitValue = this._activeAnchor === 'start'
            ? this._startValue
            : this._endValue ?? this._startValue;

        let panelMinTime: DateTimeValue | null = null;
        let panelMaxTime: DateTimeValue | null = null;

        if (this._activeAnchor === 'end' && this._startValue) {
            panelMinTime = this._startValue;
        }
        if (this._activeAnchor === 'start' && this._endValue) {
            panelMaxTime = this._endValue;
        }

        const panelCmp = new TimePanelComponent({
            value: panelInitValue,
            showSeconds: this.getData('showSeconds') ?? true,
            showConfirm: true,
            minTime: panelMinTime,
            maxTime: panelMaxTime,
        });

        panelCmp.on('confirm', (ctx: any) => {
            const selectedValue = ctx.data.value;
            this._applySelection(selectedValue);
            this._closeDropdown();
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

    _applySelection(selectedValue: DateTimeValue): void {
        if (this._activeAnchor === 'start') {
            this._startValue = selectedValue;
            this._activeAnchor = 'end';
            this._endValue = null;
        } else {
            this._endValue = selectedValue;
            this._activeAnchor = 'start';
        }

        this._syncDisplayValue();

        this.emit('timeRangePicker:change', {
            rangeStart: this._startValue ? dateTimeValueToDate(this._startValue) : null,
            rangeEnd: this._endValue ? dateTimeValueToDate(this._endValue) : null,
        });
    }

    _syncDisplayValue(): void {
        const fieldItem = this._fieldItem;
        if (!fieldItem) return;
        const text = this._formatRangeValue();
        fieldItem.value = text;
        this._value = text;
        this._toggleClearBtn();
    }

    _formatPlaceholder(): string {
        const showSeconds = this.getData('showSeconds') ?? true;
        return showSeconds ? '00:00:00' : '00:00';
    }

    _formatRangeValue(): string {
        const placeholder = this._formatPlaceholder();
        if (!this._startValue && !this._endValue) return `${placeholder} ~ ${placeholder}`;
        if (!this._startValue) return `${placeholder} ~ ${this._formatSingleValue(this._endValue!)}`;
        const start = this._formatSingleValue(this._startValue);
        if (!this._endValue) return `${start} ~ ${placeholder}`;
        const end = this._formatSingleValue(this._endValue);
        return `${start} ~ ${end}`;
    }

    _formatSingleValue(v: DateTimeValue): string {
        const h = String(v.hour).padStart(2, '0');
        const min = String(v.minute).padStart(2, '0');
        const sec = String(v.second ?? 0).padStart(2, '0');
        const showSeconds = this.getData('showSeconds') ?? true;
        return showSeconds ? `${h}:${min}:${sec}` : `${h}:${min}`;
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

TimeRangePickerComponent.define(TimeRangePickerComponentDefs);

export { TimeRangePickerComponent };
export type TimeRangePickerComponentInstance = InstanceType<typeof TimeRangePickerComponent>;
