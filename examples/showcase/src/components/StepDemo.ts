import type { DemoConfig } from './types';

export const STEP_DEMO: DemoConfig = {
    title: 'Step 步骤条',
    description: '步骤条组件，支持 activeIndex 状态同步、wait/process/finish/error 四种状态、自定义图标',
    sections: [
        {
            label: '基础步骤条',
            code: `{ type: 'step', options: { items: [...], activeIndex: 1 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'step',
                        options: {
                            items: [
                                { title: '账号', description: '填写账号信息' },
                                { title: '验证', description: '验证身份' },
                                { title: '完成', description: '注册完成' },
                            ],
                            activeIndex: 1,
                        },
                    },
                ],
            },
        },
        {
            label: '当前步骤：第一步',
            code: `{ type: 'step', options: { items: [...], activeIndex: 0 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'step',
                        options: {
                            items: [
                                { title: '填写信息' },
                                { title: '确认信息' },
                                { title: '提交完成' },
                            ],
                            activeIndex: 0,
                        },
                    },
                ],
            },
        },
        {
            label: '当前步骤：最后一步（已完成）',
            code: `{ type: 'step', options: { items: [...], activeIndex: 2 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'step',
                        options: {
                            items: [
                                { title: '填写信息' },
                                { title: '确认信息' },
                                { title: '提交完成' },
                            ],
                            activeIndex: 2,
                        },
                    },
                ],
            },
        },
        {
            label: '带描述的步骤条',
            code: `{ type: 'step', options: { items: [{ title, description }], activeIndex: 1 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'step',
                        options: {
                            items: [
                                { title: '创建项目', description: '选择项目类型和模板' },
                                { title: '配置环境', description: '设置开发环境参数' },
                                { title: '开发编码', description: '编写业务代码' },
                                { title: '部署上线', description: '发布到生产环境' },
                            ],
                            activeIndex: 1,
                        },
                    },
                ],
            },
        },
        {
            label: '五步流程',
            code: `{ type: 'step', options: { items: [...], activeIndex: 3 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                children: [
                    {
                        type: 'step',
                        options: {
                            items: [
                                { title: '需求分析' },
                                { title: '设计' },
                                { title: '开发' },
                                { title: '测试' },
                                { title: '发布' },
                            ],
                            activeIndex: 3,
                        },
                    },
                ],
            },
        },
    ],
};
