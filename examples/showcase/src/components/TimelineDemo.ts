import type { DemoConfig } from './types';

export const TIMELINE_DEMO: DemoConfig = {
    title: 'Timeline 时间线',
    description: '时间线组件，支持 color 标记（default/primary/success/warning/error）、pending 虚线、自定义 dot',
    sections: [
        {
            label: '基础时间线',
            code: `{ type: 'timeline', options: { items: [{ title, description, timestamp }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '400px' },
                children: [
                    {
                        type: 'timeline',
                        options: {
                            items: [
                                { title: '创建项目', description: '项目初始化完成', timestamp: '2024-01-01' },
                                { title: '开发阶段', description: '核心功能开发', timestamp: '2024-02-15' },
                                { title: '测试阶段', description: '功能测试与修复', timestamp: '2024-03-01' },
                                { title: '发布上线', description: '正式发布到生产环境', timestamp: '2024-03-20' },
                            ],
                        },
                    },
                ],
            },
        },
        {
            label: '带颜色标记',
            code: `{ type: 'timeline', options: { items: [{ title, color: 'primary | success | warning | error' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '400px' },
                children: [
                    {
                        type: 'timeline',
                        options: {
                            items: [
                                { title: '订单创建', description: '用户下单', timestamp: '10:00', color: 'primary' },
                                { title: '支付成功', description: '完成支付', timestamp: '10:05', color: 'success' },
                                { title: '发货提醒', description: '等待发货', timestamp: '10:30', color: 'warning' },
                                { title: '配送异常', description: '地址有误', timestamp: '12:00', color: 'error' },
                            ],
                        },
                    },
                ],
            },
        },
        {
            label: 'pending 状态（虚线末尾）',
            code: `{ type: 'timeline', options: { items: [...], pending: true } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '400px' },
                children: [
                    {
                        type: 'timeline',
                        options: {
                            items: [
                                { title: '提交申请', description: '已提交', timestamp: '2024-01-01', color: 'success' },
                                { title: '审核中', description: '等待审核', timestamp: '2024-01-05', color: 'primary' },
                                { title: '完成', description: '待完成', timestamp: '待定' },
                            ],
                            pending: true,
                        },
                    },
                ],
            },
        },
        {
            label: '仅标题（无描述和时间戳）',
            code: `{ type: 'timeline', options: { items: [{ title: '...' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '400px' },
                children: [
                    {
                        type: 'timeline',
                        options: {
                            items: [
                                { title: '第一步' },
                                { title: '第二步' },
                                { title: '第三步', color: 'success' },
                            ],
                        },
                    },
                ],
            },
        },
    ],
};
