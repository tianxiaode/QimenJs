import type { TemplateDecl } from '@/component-core';

export const TIME_PANEL_TPL: TemplateDecl = {
    tag: 'div',
    classes: 'q-tpanel',
    children: [
        {
            tag: 'div',
            name: 'nav',
            classes: 'q-tpanel__nav',
            children: [
                {
                    tag: 'div',
                    name: 'timeNav',
                    classes: 'q-tpanel__time-nav',
                    children: [
                        { tag: 'button', name: 'hourBtn', classes: 'q-tpanel__time-btn' },
                        {
                            tag: 'span',
                            name: 'timeSep1',
                            classes: 'q-tpanel__time-sep',
                            options: { text: ':' },
                        },
                        { tag: 'button', name: 'minuteBtn', classes: 'q-tpanel__time-btn' },
                        {
                            tag: 'span',
                            name: 'timeSep2',
                            classes: 'q-tpanel__time-sep',
                            options: { text: ':' },
                        },
                        {
                            tag: 'div',
                            name: 'secondGroup',
                            classes: 'q-tpanel__time-group',
                            children: [
                                {
                                    tag: 'button',
                                    name: 'secondBtn',
                                    classes: 'q-tpanel__time-btn',
                                },
                            ],
                        },
                    ],
                },
                {
                    tag: 'button',
                    name: 'confirmBtn',
                    classes: 'q-tpanel__confirm-btn',
                },
            ],
        },
        {
            tag: 'div',
            name: 'body',
            classes: 'q-tpanel__body',
            children: [
                { tag: 'div', name: 'hourPanel', classes: 'q-tpanel__panel-view' },
                { tag: 'div', name: 'minutePanel', classes: 'q-tpanel__panel-view hidden' },
                { tag: 'div', name: 'secondPanel', classes: 'q-tpanel__panel-view hidden' },
            ],
        },
    ],
};
