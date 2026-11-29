import type { TemplateDecl } from '@/component-core';

export const WEEK_PANEL_TPL: TemplateDecl = {
    tag: 'div',
    classes: 'q-wpanel',
    children: [
        { tag: 'div', name: 'weekGrid', classes: 'q-wpanel__grid' },
    ],
};
