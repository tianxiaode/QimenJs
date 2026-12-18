import { Component } from '../Component';
import type { TemplateDecl } from '../types';
import type { Definitions } from '@/composable';
import { LOADING_TPL } from './loading-tpl';
import './loading.css';

class LoadingComponent extends Component {
    static type = 'loading';

    get tpl(): TemplateDecl {
        return LOADING_TPL;
    }

    show(): void {
        const anchor = this.anchor ?? this.rawOptions?.anchor;
        if (!anchor) return;
        this._showOverlay({ anchor, placement: 'anchor-center' });
    }

    hide(): void {
        this._hideOverlay();
    }

    _onTextOptionChange(value: string): void {
        this.setNodeText(value, "text");
    }
}

const LoadingComponentDefs: Definitions = {
    options: {
        text: null,
        persistent: true,
        closeOnScroll: false,
        closeOnOutsideClick: false,
        closeOnEscape: false,
    },
};

LoadingComponent.define(LoadingComponentDefs);

export { LoadingComponent };
export type LoadingComponentInstance = InstanceType<typeof LoadingComponent>;
