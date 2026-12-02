import { ItemGroupStaticComponent } from '../itemgroup/ItemGroupStaticComponent';
import { HtmlComponent } from '../html/HtmlComponent';
import { SpacerComponent } from '@qimenjs/component-core';
import { Definitions } from '@/composable';
import './header.css';

const LEFT_SPACER_ORDER = 9500;
const ICON_ORDER = 9600;
const TITLE_ORDER = 10000;
const RIGHT_SPACER_ORDER = 10500;
const EXPAND_ORDER = 10600;
const CLOSE_ORDER = 10700;

const HeaderComponentDefs: Definitions = {
    options: {
        title: null,
        subtitle: null,
        titleCls: null,
        titleStyle: null,
        iconCls: null,
        closable: false,
        expandable: false,
    },
    fields: {
        _titleComp: undefined,
        _leftSpacers: [],
        _rightSpacers: [],
        _expandState: false,
    },
} as const;

class HeaderComponent extends ItemGroupStaticComponent {
    static type = 'header';

    get defaultOptions(): Record<string, any> {
        return {
            ...super.defaultOptions,
            defaultItemType: 'icon',
            defaultItemOption: { clickable: true },
        };
    }

    onAfterInit(): void {
        super.onAfterInit();
        this.addCls('q-header');
        this._refreshFixedElements();
    }

    _refreshFixedElements(): void {
        const container = this.getNodeEl('itemContainer');
        if (!container) return;

        const title = this.getData('title');
        if (title && !this._titleComp) {
            this._titleComp = new HtmlComponent({ content: this._buildTitleContent() });
            this._titleComp.addCls('q-header__title');
            const titleCls = this.getData('titleCls');
            if (titleCls) this._titleComp.addCls(titleCls);
            const titleStyle = this.getData('titleStyle');
            if (titleStyle) this._titleComp.setStyles(titleStyle);
            this._titleComp.order = TITLE_ORDER;
            container.appendChild(this._titleComp.el);
        } else if (!title && this._titleComp) {
            this._titleComp.dispose();
            this._titleComp = undefined;
        }

        this._rebalanceSpacers();
    }

    _buildTitleContent(): string {
        const title = this.getData('title') ?? '';
        const subtitle = this.getData('subtitle');
        if (subtitle) {
            return `${title} <span class="q-header__subtitle">${subtitle}</span>`;
        }
        return title;
    }

    _rebalanceSpacers(): void {
        const container = this.getNodeEl('itemContainer');
        if (!container) return;

        for (const s of this._leftSpacers) s.dispose();
        for (const s of this._rightSpacers) s.dispose();
        this._leftSpacers = [];
        this._rightSpacers = [];

        const nL = this._countLeftItems();
        const nR = this._countRightItems();
        const diff = Math.abs(nL - nR);
        if (diff === 0) return;

        const spacerWidth = 'var(--q-header-tool-w, 36px)';
        if (nL > nR) {
            for (let i = 0; i < diff; i++) {
                const spacer = new SpacerComponent({ width: spacerWidth });
                spacer.order = RIGHT_SPACER_ORDER;
                container.appendChild(spacer.el);
                this._rightSpacers.push(spacer);
            }
        } else {
            for (let i = 0; i < diff; i++) {
                const spacer = new SpacerComponent({ width: spacerWidth });
                spacer.order = LEFT_SPACER_ORDER;
                container.appendChild(spacer.el);
                this._leftSpacers.push(spacer);
            }
        }

        this._reorderDOM();
    }

    _countLeftItems(): number {
        const items = this.items;
        if (!Array.isArray(items)) return 0;
        return items.filter((item: any) => (item.order ?? 0) < TITLE_ORDER).length;
    }

    _countRightItems(): number {
        const items = this.items;
        if (!Array.isArray(items)) return 0;
        return items.filter((item: any) => (item.order ?? 0) > TITLE_ORDER).length;
    }

    _createItem(data: Record<string, any>): any {
        const component = super._createItem(data);
        if (component) {
            component.order = data.order ?? 0;
        }
        return component;
    }

    _reorderDOM(): void {
        const container = this.getNodeEl('itemContainer');
        if (!container) return;
        const all: { el: HTMLElement; order: number }[] = [];
        const items = this.items;
        if (Array.isArray(items)) {
            for (const component of items) {
                all.push({ el: component.el, order: component.order ?? 0 });
            }
        }
        if (this._titleComp) {
            all.push({ el: this._titleComp.el, order: TITLE_ORDER });
        }
        for (const s of this._leftSpacers) {
            all.push({ el: s.el, order: LEFT_SPACER_ORDER });
        }
        for (const s of this._rightSpacers) {
            all.push({ el: s.el, order: RIGHT_SPACER_ORDER });
        }
        all.sort((a, b) => a.order - b.order);
        for (const { el } of all) {
            container.appendChild(el);
        }
    }

    add(data: Record<string, any>): any {
        const result = super.add(data);
        this._rebalanceSpacers();
        return result;
    }

    insert(index: number, data: Record<string, any>): any {
        const result = super.insert(index, data);
        this._rebalanceSpacers();
        return result;
    }

    removeAt(index: number): any {
        const result = super.removeAt(index);
        this._rebalanceSpacers();
        return result;
    }

    clear(): void {
        super.clear();
        this._rebalanceSpacers();
    }

    setItems(datas: Record<string, any>[]): void {
        super.setItems(datas);
        this._rebalanceSpacers();
    }

    _onTitleOptionChange(): void {
        if (this._titleComp) {
            this._titleComp.setData('content', this._buildTitleContent());
        }
    }

    _onSubtitleOptionChange(): void {
        if (this._titleComp) {
            this._titleComp.setData('content', this._buildTitleContent());
        }
    }

    _onTitleClsOptionChange(value: string, old: string): void {
        if (this._titleComp) {
            if (old) this._titleComp.removeCls(old);
            if (value) this._titleComp.addCls(value);
        }
    }

    _onTitleStyleOptionChange(value: Record<string, string>): void {
        if (this._titleComp) {
            this._titleComp.setStyles(value);
        }
    }

    _onIconClsOptionChange(value: string, old?: string): void {
        if (value) {
            if (!this._findFixedItem('icon')) {
                this.add({ iconCls: value, order: ICON_ORDER });
            }
        } else if (old) {
            this._removeFixedItem('icon');
        }
    }

    _onClosableOptionChange(value: boolean, old?: boolean): void {
        if (value) {
            if (!this._findFixedItem('close')) {
                this.add({
                    iconCls: 'q-close',
                    action: 'close',
                    order: CLOSE_ORDER,
                    clickable: true,
                });
            }
        } else if (old) {
            this._removeFixedItem('close');
        }
    }

    _onExpandableOptionChange(value: boolean, old?: boolean): void {
        if (value) {
            if (!this._findFixedItem('expand')) {
                const item = this.add({
                    iconCls: 'q-caret',
                    action: 'expand',
                    order: EXPAND_ORDER,
                    clickable: true,
                });
                this._applyExpandState(item);
            }
        } else if (old) {
            this._removeFixedItem('expand');
        }
    }

    /**
     * 同步折叠/展开箭头方向（展开朝上、折叠朝下），供父级（Panel/Accordion）调用
     */
    setExpandState(expanded: boolean): void {
        this._expandState = expanded;
        this._applyExpandState(this._findFixedItem('expand') as any);
    }

    _applyExpandState(item: any): void {
        if (!item) return;
        item.toggleCls('q-caret--top', !!this._expandState, 'icon');
    }

    _findFixedItem(kind: 'icon' | 'close' | 'expand'): any {
        const items = this.items;
        if (!Array.isArray(items)) return undefined;
        const order = kind === 'icon' ? ICON_ORDER : kind === 'close' ? CLOSE_ORDER : EXPAND_ORDER;
        return items.find((item: any) => item.order === order);
    }

    _removeFixedItem(kind: 'icon' | 'close' | 'expand'): void {
        const items = this.items;
        if (!Array.isArray(items)) return;
        const order = kind === 'icon' ? ICON_ORDER : kind === 'close' ? CLOSE_ORDER : EXPAND_ORDER;
        for (let i = items.length - 1; i >= 0; i--) {
            if (items[i]?.order === order) {
                this.removeAt(i);
                return;
            }
        }
    }

    onBeforeDispose(): void {
        this._titleComp?.dispose();
        for (const s of this._leftSpacers) s.dispose();
        for (const s of this._rightSpacers) s.dispose();
        this._leftSpacers = [];
        this._rightSpacers = [];
        super.onBeforeDispose();
    }
}

HeaderComponent.define(HeaderComponentDefs);

export { HeaderComponent };
