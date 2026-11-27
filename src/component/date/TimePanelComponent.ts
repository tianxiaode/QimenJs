/**
 * TimePanelComponent 独立时间选择面板
 *
 * 不包含日期部分，顶部时间标签栏（时:分:秒）+ 中间面板切换。
 * 复用 HourPanelAbility / MinutePanelAbility / SecondPanelAbility。
 *
 * 交互：
 * - 顶部 "时:分:秒" 各部分可点击切换到对应选择面板
 * - 选中面板内容立即更新值
 * - 确认按钮触发 confirm 事件
 *
 * 事件：change / confirm
 */

import { Component } from '@qimenjs/component-core';
import type { TemplateDecl, DomEventsMap } from '@qimenjs/component-core';
import { Definitions } from '@/composable';
import { TIME_PANEL_TPL } from './time-panel-tpl';
import { createDateTimeValue, type DateTimeValue } from '@/utils/date';
import { HourPanelAbility } from './abilities/HourPanelAbility';
import { MinutePanelAbility } from './abilities/MinutePanelAbility';
import { SecondPanelAbility } from './abilities/SecondPanelAbility';
import './time-panel.css';
import './date-panel.css';
import './hourpanel.css';
import './minutepanel.css';
import './secondpanel.css';

const TimePanelComponentDefs: Definitions = {
    options: {
        value: null,
        showSeconds: true,
        showConfirm: true,
        minTime: null,
        maxTime: null,
    },
} as const;

type TimeView = 'hour' | 'minute' | 'second';

class TimePanelComponent extends Component {
    static type = 'time-panel';

    domEvents: DomEventsMap = {
        click: [
            { path: 'hourBtn', handler: 'onHourBtnClick' },
            { path: 'minuteBtn', handler: 'onMinuteBtnClick' },
            { path: 'secondBtn', handler: 'onSecondBtnClick' },
            { path: 'confirmBtn', handler: 'onConfirmBtnClick' },
        ],
    };

    get tpl(): TemplateDecl {
        return TIME_PANEL_TPL;
    }

    _value: DateTimeValue = createDateTimeValue();
    _currentView: TimeView = 'hour';
    _minTime: DateTimeValue | null = null;
    _maxTime: DateTimeValue | null = null;
    _onHourPanelComplete: ((value: DateTimeValue) => void) | null = null;
    _onMinutePanelComplete: ((value: DateTimeValue) => void) | null = null;
    _onSecondPanelComplete: ((value: DateTimeValue) => void) | null = null;

    onAfterInit(): void {
        this._value = this.getData('value') ?? createDateTimeValue();
        this._minTime = this.getData('minTime');
        this._maxTime = this.getData('maxTime');

        const showSeconds = this.getData('showSeconds') ?? true;
        if (!showSeconds) {
            this.addCls('hidden', 'secondGroup');
            this.addCls('hidden', 'timeSep2');
        }

        if (this.getData('showConfirm')) {
            this.setNodeText('✓', 'confirmBtn');
        } else {
            this.addCls('hidden', 'confirmBtn');
        }

        this._updateTimeBar();
        this._switchToPanel('hour');
    }

    onBeforeDispose(): void {
        this.disposeHourPanel?.();
        this.disposeMinutePanel?.();
        this.disposeSecondPanel?.();
    }

    onHourBtnClick(): void {
        this._switchToPanel('hour');
    }

    onMinuteBtnClick(): void {
        this._switchToPanel('minute');
    }

    onSecondBtnClick(): void {
        this._switchToPanel('second');
    }

    onConfirmBtnClick(): void {
        this._syncPanelValues();
        this.emit('confirm', { value: this._value });
    }

    _switchToPanel(view: TimeView): void {
        this._currentView = view;

        this.addCls('hidden', 'hourPanel');
        this.addCls('hidden', 'minutePanel');
        this.addCls('hidden', 'secondPanel');
        this.removeCls('hidden', `${view}Panel`);

        this.disposeHourPanel?.();
        this.disposeMinutePanel?.();
        this.disposeSecondPanel?.();

        const value = this._value;

        switch (view) {
            case 'hour':
                this.renderHourPanel(value);
                this._applyHourConstraints();
                this._onHourPanelComplete = (v: DateTimeValue) => {
                    this._value = { ...this._value, hour: v.hour };
                    this._updateTimeBar();
                    this.emit('change', { value: this._value });
                };
                break;
            case 'minute':
                this.renderMinutePanel(value);
                this._onMinutePanelComplete = (v: DateTimeValue) => {
                    this._value = { ...this._value, minute: v.minute };
                    this._updateTimeBar();
                    this.emit('change', { value: this._value });
                };
                break;
            case 'second':
                this.renderSecondPanel(value);
                this._onSecondPanelComplete = (v: DateTimeValue) => {
                    this._value = { ...this._value, second: v.second };
                    this._updateTimeBar();
                    this.emit('change', { value: this._value });
                };
                break;
        }
    }

    _updateTimeBar(): void {
        this.setNodeText(String(this._value.hour).padStart(2, '0'), 'hourBtn');
        this.setNodeText(String(this._value.minute).padStart(2, '0'), 'minuteBtn');
        const showSeconds = this.getData('showSeconds') ?? true;
        if (showSeconds) {
            this.setNodeText(String(this._value.second ?? 0).padStart(2, '0'), 'secondBtn');
        }
    }

    _applyHourConstraints(): void {
        const container = this.getNodeEl('hourPanel');
        if (!container) return;

        const cells = container.querySelectorAll('.q-dtpanel__cell') as NodeListOf<HTMLElement>;
        cells.forEach((cell) => {
            const hourStr = cell.dataset.value;
            if (hourStr === undefined) return;
            const hour = parseInt(hourStr);
            if (isNaN(hour)) return;

            let disabled = false;
            if (this._minTime && hour < this._minTime.hour) disabled = true;
            if (this._maxTime && hour > this._maxTime.hour) disabled = true;

            if (disabled) {
                cell.classList.add('q-dtpanel__cell--disabled');
                delete cell.dataset.value;
            }
        });
    }

    _syncPanelValues(): void {
        const hourValue = this.getHourPanelValue?.();
        if (hourValue) {
            this._value = { ...this._value, hour: hourValue.hour };
        }
        const minuteValue = this.getMinutePanelValue?.();
        if (minuteValue) {
            this._value = { ...this._value, minute: minuteValue.minute };
        }
        const secondValue = this.getSecondPanelValue?.();
        if (secondValue) {
            this._value = { ...this._value, second: secondValue.second };
        }
        this._updateTimeBar();
    }

    getEventData(_nodeName: string, _eventName: string, _eventType: string): Record<string, any> {
        return { value: this._value };
    }

    get panelValue(): DateTimeValue {
        return this._value;
    }
}

TimePanelComponent.use(HourPanelAbility);
TimePanelComponent.use(MinutePanelAbility);
TimePanelComponent.use(SecondPanelAbility);
TimePanelComponent.define(TimePanelComponentDefs);

export { TimePanelComponent };
export type TimePanelComponentInstance = InstanceType<typeof TimePanelComponent>;
