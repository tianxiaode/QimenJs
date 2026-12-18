/**
 * EntityToolbarComponent — 已废弃，请使用 ToolbarComponent
 *
 * 向后兼容别名，功能已合并到 ToolbarComponent。
 * 通过 pagination/crud option + PaginationStateAbility/EntitySyncAbility 驱动。
 *
 * @deprecated 使用 ToolbarComponent 替代
 */

import { ToolbarComponent } from '../toolbar/ToolbarComponent';
import './entitytoolbar.css';

class EntityToolbarComponent extends ToolbarComponent {
    static type = 'entity-toolbar';

    get defaultOptions(): Record<string, any> {
        return { ...super.defaultOptions, defaultItemType: 'Button' };
    }

    onAfterInit(): void {
        this.addCls('q-entity-toolbar');
        super.onAfterInit();
    }
}

export { EntityToolbarComponent };
export type EntityToolbarComponentInstance = InstanceType<typeof EntityToolbarComponent>;

// 向后兼容类型别名
export type { ToolbarItemConfig as EntityToolbarItemDef } from '../toolbar/types';
export type { ToolbarState as EntityToolbarState } from '../toolbar/types';
export type { ToolbarItemState as EntityToolbarItemState } from '../toolbar/types';
