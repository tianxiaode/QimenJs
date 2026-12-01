/**
 * TextCellComponent 文本单元格组件
 *
 * 在 BaseCell 基础上增加格式化支持。
 * format 通过 initConfig 编译时传入，运行时 update() 内应用。
 * 继承父类模板（content 占位节点），仅扩展格式化逻辑。
 *
 * @example
 * ```ts
 * // 纯文本
 * const cell = new TextCellComponent({ align: 'left' });
 * cell.update({ value: '张三' });
 *
 * // 格式化数字
 * const cell = new TextCellComponent({ align: 'right', format: 'currency' });
 * cell.update({ value: 12345.67 });  // → ¥12,345.67
 *
 * // 自定义格式化
 * const cell = new TextCellComponent({ format: (v) => v ? '是' : '否' });
 * cell.update({ value: true });  // → 是
 * ```
 */

import { BaseCellComponent } from './BaseCellComponent';
import { Definitions } from '@/composable';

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
        return this._applyFormatPreset(value, this.format);
    }

    _applyFormatPreset(value: any, preset: string): string {
        if (value == null) return '';
        switch (preset) {
            case 'number':
                return Number(value).toLocaleString();
            case 'integer':
                return Math.round(Number(value)).toLocaleString();
            case 'currency':
                return Number(value).toLocaleString(undefined, {
                    style: 'currency',
                    currency: 'CNY',
                });
            case 'percent':
                return `${Number(value).toLocaleString()}%`;
            case 'date': {
                const d = value instanceof Date ? value : new Date(value);
                if (isNaN(d.getTime())) return String(value);
                const y = d.getFullYear();
                const m = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                return `${y}-${m}-${day}`;
            }
            default:
                return String(value);
        }
    }
}

TextCellComponent.define(TextCellComponentDefs);

export { TextCellComponent };
