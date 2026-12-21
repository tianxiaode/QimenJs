/**
 * CRUD 按钮工厂 — 标准节点定义 + 工厂方法
 *
 * 纯数据/纯函数模块，无 this 依赖。
 * 使用时 `...createCrudItems(config)` 展开到 toolbar 的 items 数组。
 */

import type { ToolbarItemConfig, BuiltinItemDef } from './types';
import { ButtonComponent } from '../button/ButtonComponent';

// ══════════════════════════════════════════════════════════════
// CRUD 按钮 name 集合（供事件路由判断用）
// ══════════════════════════════════════════════════════════════

/** CRUD按钮名称集合 */
export const CRUD_ITEM_NAMES = new Set([
    'create',
    'edit',
    'delete',
    'refresh',
    'save',
    'import',
    'export',
]);

// ══════════════════════════════════════════════════════════════
// 内置定义（图标使用 QIcon 字体类）
// ══════════════════════════════════════════════════════════════

const CRUD_DEFS: Record<string, BuiltinItemDef> = {
    create: {
        name: 'create',
        type: ButtonComponent,
        order: 200,
        iconCls: 'q-icon-add',
        hint: '@toolbar.create',
        variant: 'primary',
    },
    edit: {
        name: 'edit',
        type: ButtonComponent,
        order: 210,
        iconCls: 'q-icon-edit',
        hint: '@toolbar.edit',
        variant: 'default',
    },
    delete: {
        name: 'delete',
        type: ButtonComponent,
        order: 220,
        iconCls: 'q-icon-delete',
        hint: '@toolbar.delete',
        variant: 'warning',
    },
    refresh: {
        name: 'refresh',
        type: ButtonComponent,
        order: 230,
        iconCls: 'q-icon-refresh',
        hint: '@toolbar.refresh',
        variant: 'default',
    },
    save: {
        name: 'save',
        type: ButtonComponent,
        order: 240,
        iconCls: 'q-icon-save',
        hint: '@toolbar.save',
        variant: 'primary',
    },
    import: {
        name: 'import',
        type: ButtonComponent,
        order: 250,
        iconCls: 'q-icon-import',
        hint: '@toolbar.import',
        variant: 'default',
    },
    export: {
        name: 'export',
        type: ButtonComponent,
        order: 260,
        iconCls: 'q-icon-export',
        hint: '@toolbar.export',
        variant: 'default',
    },
};

/** CRUD minimal 预设（仅 create, edit, delete, refresh） */
const CRUD_MINIMAL = new Set(['create', 'edit', 'delete', 'refresh']);

// ══════════════════════════════════════════════════════════════
// 工厂方法
// ══════════════════════════════════════════════════════════════

/**
 * 创建 CRUD 按钮 items 数组
 *
 * @param config - 按钮名 → true（默认）/ false（跳过）/ 对象（覆盖）
 * @returns item 数据数组，可直接展开到 toolbar items
 */
export function createCrudItems(
    config?: Record<string, boolean | ToolbarItemConfig>
): Record<string, any>[] {
    const items: Record<string, any>[] = [];

    // 无 config 时返回全部默认项
    const entries = config ?? Object.fromEntries(Object.keys(CRUD_DEFS).map(k => [k, true]));

    for (const [key, val] of Object.entries(entries)) {
        if (val === false) continue;

        const def = CRUD_DEFS[key];
        if (!def) continue;

        const override = val === true ? {} : (val as ToolbarItemConfig);
        items.push(buildCrudItem(def, override));
    }

    return items;
}

/**
 * 从预设生成 CRUD config
 */
export function resolveCrudConfig(
    config: boolean | 'full' | 'minimal' | Record<string, boolean | ToolbarItemConfig>
): Record<string, boolean | ToolbarItemConfig> | undefined {
    if (config === true || config === 'full') {
        return undefined; // undefined → createCrudItems 返回全部默认
    }
    if (config === 'minimal') {
        const result: Record<string, boolean> = {};
        for (const key of Object.keys(CRUD_DEFS)) {
            result[key] = CRUD_MINIMAL.has(key);
        }
        return result;
    }
    return config as Record<string, boolean | ToolbarItemConfig>;
}

// ══════════════════════════════════════════════════════════════
// 内部构建逻辑
// ══════════════════════════════════════════════════════════════

function buildCrudItem(def: BuiltinItemDef, override: ToolbarItemConfig): Record<string, any> {
    const name = override.name ?? def.name;
    const order = override.order ?? def.order;
    const iconCls = override.iconCls ?? def.iconCls;
    const hint = override.hint ?? def.hint;
    const variant = override.variant ?? def.variant;
    const showIcon = override.showIcon ?? true;
    const showText = override.showText ?? false;
    const text = override.text ?? '';

    const variantCls = variant && variant !== 'default' ? ` q-button--color-${variant}` : '';
    return {
        type: ButtonComponent,
        name,
        action: name,
        iconCls: showIcon ? iconCls : '',
        text: showText ? text : '',
        hint,
        cls: `q-toolbar__btn q-toolbar__btn--${name} q-button--ghost${variantCls}${override.cls ? ' ' + override.cls : ''}`,
        order,
    };
}
