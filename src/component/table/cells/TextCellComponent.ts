/**
 * TextCellComponent 文本单元格组件
 *
 * 在 BaseCell 基础上增加格式化支持。
 * format 通过 initConfig 编译时传入，运行时 update() 内应用。
 * 继承父类模板（content 占位节点），仅扩展格式化逻辑。
 *
 * format 支持三种形式：
 * - 预设名（string）：'number' | 'integer' | 'currency' | 'percent' | 'date'
 * - 格式化选项（object）：{ type: 'date', style: 'medium' } 等
 * - 自定义函数：(value, row) => string
 *
 * 格式化优先级：pattern > style > 默认
 * - pattern：使用 utils 格式化函数，输出固定不随 locale 变化
 * - style：使用 i18n 格式化函数，输出随 locale 配置切换
 *
 * @example
 * ```ts
 * // 预设名
 * format: 'currency'           // → ¥12,345.67（locale 感知）
 *
 * // 格式化选项
 * format: { type: 'date', style: 'medium' }           // → 2025年1月15日（locale 感知）
 * format: { type: 'datetime', pattern: 'yyyy-MM-dd HH:mm' } // → 2025-01-15 14:30（固定格式）
 * format: { type: 'number', pattern: '#,##0.00' }     // → 12,345.67（固定格式）
 *
 * // 自定义函数
 * format: (v) => v ? '是' : '否'
 * ```
 */

import { BaseCellComponent } from './BaseCellComponent';
import { Definitions } from '@/composable';
import { formatDate as utilsFormatDate } from '@/utils/date/format';
import { formatNumber as utilsFormatNumber, formatCurrency as utilsFormatCurrency } from '@/utils/number/format';
import { getI18nManager } from '@/i18n';
import type { FormatOptions, FormatPreset, CurrencyFormatOptions } from '../column-types';

const PRESET_TO_OPTIONS: Record<FormatPreset, FormatOptions> = {
    number: { type: 'number' },
    integer: { type: 'number', decimalDigits: 0 },
    currency: { type: 'currency' },
    percent: { type: 'percent' },
    date: { type: 'date', style: 'short' },
};

const TextCellComponentDefs: Definitions = {
    options: {
        format: null,
        enumMap: null,
    },
} as const;

class TextCellComponent extends BaseCellComponent {
    _onValueOptionChange(value: any): void {
        const display = this._formatValue(value);
        this.setNodeText(display, 'content');
    }

    _formatValue(value: any): string {
        if (this.enumMap && value != null) {
            const mapped = this.enumMap[String(value)];
            if (mapped !== undefined) return mapped;
        }
        if (this.format === undefined || this.format === null) return String(value ?? '');
        if (typeof this.format === 'function') return this.format(value, undefined);
        if (typeof this.format === 'string') {
            const opts = PRESET_TO_OPTIONS[this.format as FormatPreset];
            if (opts) return this._applyFormatOptions(value, opts);
            return String(value);
        }
        if (typeof this.format === 'object' && this.format !== null) {
            return this._applyFormatOptions(value, this.format as FormatOptions);
        }
        return String(value);
    }

    _applyFormatOptions(value: any, opts: FormatOptions): string {
        if (value == null) return '';
        switch (opts.type) {
            case 'date':
                return this._formatDate(value, opts.style ?? 'short', opts.pattern);
            case 'time':
                return this._formatTime(value, opts.style ?? 'short', opts.pattern);
            case 'datetime':
                return this._formatDateTime(value, opts.style ?? 'short', opts.pattern);
            case 'number':
                return this._formatNumber(value, opts.decimalDigits, opts.pattern);
            case 'currency':
                return this._formatCurrency(value, opts);
            case 'percent':
                return this._formatPercent(value, opts.decimalDigits, opts.pattern);
            default:
                return String(value);
        }
    }

    _formatDate(value: any, style: string, pattern?: string): string {
        const d = value instanceof Date ? value : new Date(value);
        if (isNaN(d.getTime())) return String(value);
        if (pattern) return utilsFormatDate(d, pattern);
        const i18n = getI18nManager();
        if (i18n) return i18n.formatDate(d, style);
        return utilsFormatDate(d, 'yyyy-MM-dd');
    }

    _formatTime(value: any, style: string, pattern?: string): string {
        const d = value instanceof Date ? value : new Date(value);
        if (isNaN(d.getTime())) return String(value);
        if (pattern) return utilsFormatDate(d, pattern);
        const i18n = getI18nManager();
        if (i18n) return i18n.formatTime(d, style);
        return utilsFormatDate(d, 'HH:mm');
    }

    _formatDateTime(value: any, style: string, pattern?: string): string {
        const d = value instanceof Date ? value : new Date(value);
        if (isNaN(d.getTime())) return String(value);
        if (pattern) return utilsFormatDate(d, pattern);
        const i18n = getI18nManager();
        if (i18n) {
            const datePart = i18n.formatDate(d, style);
            const timePart = i18n.formatTime(d, style);
            return `${datePart} ${timePart}`;
        }
        return utilsFormatDate(d, 'yyyy-MM-dd HH:mm');
    }

    _formatNumber(value: any, decimalDigits?: number, pattern?: string): string {
        const num = Number(value);
        if (!isFinite(num)) return String(value);
        if (pattern) return utilsFormatNumber(num, pattern);
        const i18n = getI18nManager();
        if (i18n) return i18n.formatNumber(num, { decimalDigits: decimalDigits ?? 2 });
        return num.toLocaleString(undefined, { minimumFractionDigits: decimalDigits ?? 2 });
    }

    _formatCurrency(value: any, opts: CurrencyFormatOptions): string {
        const num = Number(value);
        if (!isFinite(num)) return String(value);
        if (opts.pattern) {
            const symbol = opts.symbol ?? '';
            const formatted = utilsFormatNumber(num, opts.pattern);
            return opts.position === 'suffix' ? `${formatted}${symbol}` : `${symbol}${formatted}`;
        }
        const i18n = getI18nManager();
        if (i18n) {
            const currencyOpts: any = {};
            if (opts.symbol !== undefined) currencyOpts.symbol = opts.symbol;
            if (opts.position !== undefined) currencyOpts.position = opts.position;
            if (opts.decimalDigits !== undefined) currencyOpts.decimalDigits = opts.decimalDigits;
            return i18n.formatCurrency(num, currencyOpts);
        }
        const symbol = opts.symbol ?? '¥';
        const formatted = num.toLocaleString(undefined, { minimumFractionDigits: opts.decimalDigits ?? 2 });
        return opts.position === 'suffix' ? `${formatted}${symbol}` : `${symbol}${formatted}`;
    }

    _formatPercent(value: any, decimalDigits?: number, pattern?: string): string {
        const num = Number(value);
        if (!isFinite(num)) return String(value);
        if (pattern) return utilsFormatNumber(num, pattern);
        const i18n = getI18nManager();
        if (i18n) return i18n.formatNumber(num * 100, { decimalDigits: decimalDigits ?? 1 }) + '%';
        return `${(num * 100).toFixed(decimalDigits ?? 1)}%`;
    }
}

TextCellComponent.define(TextCellComponentDefs);

export { TextCellComponent };
