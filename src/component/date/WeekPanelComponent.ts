/**
 * WeekPanelComponent 周几多选面板
 *
 * 选择一周中的某几天（1=周一 … 7=周日，ISO 8601）。
 * rows 控制分行：1（默认单行7列）、2（4+3）、4（2+2+2+1）、7（每行1个）。
 * labels 可自定义显示文字，默认 ['一','二','三','四','五','六','日']。
 *
 * 事件：change（选中值变化时触发，携带 { value: number[] }）
 */

import { Component } from '@qimenjs/component-core';
import type { TemplateDecl, DomEventsMap } from '@qimenjs/component-core';
import { Definitions } from '@/composable';
import { SYSTEM_EVENTS } from '@/events';
import { WEEK_PANEL_TPL } from './week-panel-tpl';
import './weekpanel.css';

const VALID_ROWS = [1, 2, 4, 7];

const WeekPanelComponentDefs: Definitions = {
    options: {
        value: [],
        rows: 1,
        labels: null,
    },
} as const;

class WeekPanelComponent extends Component {
    static type = 'week-panel';

    get tpl(): TemplateDecl {
        return WEEK_PANEL_TPL;
    }

    domEvents: DomEventsMap = {
        click: [
            { path: 'weekGrid', handler: 'onGridClick' },
        ],
    };

    _value: number[] = [];
    _labels: string[] = [];
    _rows: number = 1;

    onAfterInit(): void {
        this._value = [...(this.getData('value') ?? [])];
        this._labels = this.getData('labels') ?? this._getDefaultLabels();
        this._rows = this.getData('rows') ?? 1;
        if (!VALID_ROWS.includes(this._rows)) {
            this._rows = 1;
        }

        this.systemOn(SYSTEM_EVENTS.I18N_MESSAGES_UPDATE, () => this.onLocaleChange());
        this.systemOn(SYSTEM_EVENTS.I18N_LOCALE_CHANGE, () => this.onLocaleChange());

        this._renderGrid();
    }

    onLocaleChange(): void {
        if (!this.getData('labels')) {
            this._labels = this._getDefaultLabels();
            this._renderGrid();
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

    onGridClick(domEvt: any): void {
        const originalEvent = domEvt?.data?.originalEvent;
        const target = (originalEvent?.target ?? domEvt?.target) as HTMLElement;
        const dayStr = target?.dataset?.day;
        if (dayStr === undefined) return;
        const day = parseInt(dayStr);
        if (isNaN(day) || day < 1 || day > 7) return;

        const idx = this._value.indexOf(day);
        if (idx >= 0) {
            this._value.splice(idx, 1);
        } else {
            this._value.push(day);
        }
        this._value.sort((a, b) => a - b);

        this._updateCellStates();
        this.emit('change', { value: [...this._value] });
    }

    _renderGrid(): void {
        const grid = this.getNodeEl('weekGrid');
        if (!grid) return;

        grid.innerHTML = '';
        grid.classList.add(`q-wpanel__grid--rows-${this._rows}`);

        for (let day = 1; day <= 7; day++) {
            const cell = document.createElement('div');
            cell.className = 'q-wpanel__cell';
            cell.textContent = this._labels[day - 1] ?? String(day);
            cell.dataset.day = String(day);
            if (this._value.includes(day)) {
                cell.classList.add('q-wpanel__cell--active');
            }
            grid.appendChild(cell);
        }
    }

    _updateCellStates(): void {
        const grid = this.getNodeEl('weekGrid');
        if (!grid) return;
        const cells = grid.querySelectorAll('.q-wpanel__cell') as NodeListOf<HTMLElement>;
        cells.forEach((cell) => {
            const dayStr = cell.dataset.day;
            if (dayStr === undefined) return;
            const day = parseInt(dayStr);
            if (isNaN(day)) return;
            cell.classList.toggle('q-wpanel__cell--active', this._value.includes(day));
        });
    }

    getEventData(_nodeName: string, _eventName: string, _eventType: string): Record<string, any> {
        return { value: [...this._value] };
    }

    get panelValue(): number[] {
        return [...this._value];
    }
}

WeekPanelComponent.define(WeekPanelComponentDefs);

export { WeekPanelComponent };
export type WeekPanelComponentInstance = InstanceType<typeof WeekPanelComponent>;
