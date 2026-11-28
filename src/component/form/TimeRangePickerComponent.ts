/**
 * TimeRangePickerComponent 时间范围选择器
 *
 * 从 InputComponent 派生，使用双输入框模板 + 节点名称事件绑定。
 * 使用独立的 TimePanelComponent（不含日期部分）。
 *
 * 模板结构：fieldBody 为普通 div，内含 startField / separator / endField / clearBtn
 * 事件绑定：domEvents 用节点名称路径（startField / endField / clearBtn）
 *
 * 交互流程：
 * - 点击 start 输入框 → start 面板；点击 end 输入框 → end 面板
 * - 面板打开时点击另一侧输入框可切换锚点
 * - 选完 start 或 end 后需点确认按钮关闭面板
 * - clearable 默认 true
 *
 * 事件：timeRangePicker:startChange / timeRangePicker:endChange / timeRangePicker:change / timeRangePicker:open / timeRangePicker:close
 *
 * @example
 * ```ts
 * new TimeRangePickerComponent({ label: '选择时间范围' })
 * picker.on('timeRangePicker:change', ({ rangeStart, rangeEnd }) => { ... })
 * ```
 */

import { InputComponent } from './InputComponent';
import { TimePanelComponent } from '../date/TimePanelComponent';
import { InputInfoGroupComponent } from './InputInfoGroupComponent';
import type { TemplateDecl, DomEventsMap } from '@qimenjs/component-core';
import { Definitions } from '@/composable';
import './timerangepicker.css';
import {
    createDateTimeValue,
    dateTimeValueToDate,
    type DateTimeValue,
} from '@/utils/date';

const TIMERANGEPICKER_TPL: TemplateDecl = {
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
                { tag: 'span', name: 'rangeSeparator', classes: 'q-timerangepicker__separator', options: { text: '~' } },
                { tag: 'input', name: 'endField', classes: 'q-input__field', attributes: { readonly: 'true' } },
                { tag: 'i', name: 'clearBtn', classes: 'q-icon q-close q-input__clear-btn hidden' },
            ],
        },
        { name: 'infoGroup', type: InputInfoGroupComponent },
    ],
};

const TimeRangePickerComponentDefs: Definitions = {
    options: {
        placeholder: null,
        clearable: true,
        showSeconds: true,
        rangeStart: null,
        rangeEnd: null,
    },
} as const;

class TimeRangePickerComponent extends InputComponent {
    static type = 'time-range-picker';

    get tpl(): TemplateDecl {
        return TIMERANGEPICKER_TPL;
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
        this.addCls('q-timerangepicker');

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
        this.emit('timeRangePicker:change', { rangeStart: null, rangeEnd: null });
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
            : this._endValue;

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
        const isStart = this._activeAnchor === 'start';
        if (isStart) {
            this._startValue = selectedValue;
            this._activeAnchor = 'end';
        } else {
            this._endValue = selectedValue;
            this._activeAnchor = 'start';
        }

        this._syncDisplayValue();

        const rangeStart = this._startValue ? dateTimeValueToDate(this._startValue) : null;
        const rangeEnd = this._endValue ? dateTimeValueToDate(this._endValue) : null;

        if (isStart) {
            this.emit('timeRangePicker:startChange', { rangeStart });
        } else {
            this.emit('timeRangePicker:endChange', { rangeEnd });
        }
        this.emit('timeRangePicker:change', { rangeStart, rangeEnd });
    }

    _syncDisplayValue(): void {
        const placeholder = this._formatPlaceholder();

        const startEl = this.getNodeEl('startField') as HTMLInputElement | undefined;
        const endEl = this.getNodeEl('endField') as HTMLInputElement | undefined;

        if (startEl) {
            startEl.value = this._startValue
                ? this._formatSingleValue(this._startValue)
                : placeholder;
        }
        if (endEl) {
            endEl.value = this._endValue
                ? this._formatSingleValue(this._endValue)
                : placeholder;
        }

        this._value = this._formatRangeValue();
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
