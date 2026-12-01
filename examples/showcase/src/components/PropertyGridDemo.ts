import type { DemoConfig } from './types';

export const PROPERTY_GRID_DEMO: DemoConfig = {
    title: 'PropertyGrid 属性网格',
    description: '将 JSON 数据按 fields 定义展示为 key-value 网格，支持 text/number/date/boolean/json/array 类型',
    sections: [
        {
            label: '基础属性网格',
            code: `{ type: 'property-grid', options: { fields: [...], data: {...}, cols: 2 } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '500px' },
                children: [
                    {
                        type: 'property-grid',
                        options: {
                            cols: 2,
                            fields: [
                                { key: 'name', label: '姓名' },
                                { key: 'age', label: '年龄', type: 'number' },
                                { key: 'email', label: '邮箱' },
                                { key: 'isAdmin', label: '管理员', type: 'boolean' },
                            ],
                            data: {
                                name: '张三',
                                age: 28,
                                email: 'zhangsan@example.com',
                                isAdmin: true,
                            },
                        },
                    },
                ],
            },
        },
        {
            label: '带日期和数组类型',
            code: `{ type: 'property-grid', options: { fields: [{ type: 'date' }, { type: 'array' }] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '500px' },
                children: [
                    {
                        type: 'property-grid',
                        options: {
                            cols: 2,
                            fields: [
                                { key: 'project', label: '项目名称' },
                                { key: 'createdAt', label: '创建日期', type: 'date' },
                                { key: 'status', label: '状态' },
                                { key: 'tags', label: '标签', type: 'array' },
                            ],
                            data: {
                                project: 'QimenJS',
                                createdAt: '2024-01-15',
                                status: 'active',
                                tags: ['frontend', 'component', 'framework'],
                            },
                        },
                    },
                ],
            },
        },
        {
            label: '单列布局 (cols: 1)',
            code: `{ type: 'property-grid', options: { cols: 1, fields: [...] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '400px' },
                children: [
                    {
                        type: 'property-grid',
                        options: {
                            cols: 1,
                            fields: [
                                { key: 'title', label: '标题' },
                                { key: 'author', label: '作者' },
                                { key: 'views', label: '浏览量', type: 'number' },
                            ],
                            data: {
                                title: '组件框架设计文档',
                                author: '李四',
                                views: 12345,
                            },
                        },
                    },
                ],
            },
        },
        {
            label: '三列布局 (cols: 3)',
            code: `{ type: 'property-grid', options: { cols: 3, fields: [...] } }`,
            template: {
                tag: 'div',
                classes: 'q-demo__row',
                style: { maxWidth: '600px' },
                children: [
                    {
                        type: 'property-grid',
                        options: {
                            cols: 3,
                            fields: [
                                { key: 'cpu', label: 'CPU' },
                                { key: 'memory', label: '内存', type: 'number' },
                                { key: 'disk', label: '磁盘', type: 'number' },
                                { key: 'os', label: '系统' },
                                { key: 'ip', label: 'IP地址' },
                                { key: 'uptime', label: '运行天数', type: 'number' },
                            ],
                            data: {
                                cpu: '8核',
                                memory: 32,
                                disk: 500,
                                os: 'Linux',
                                ip: '192.168.1.100',
                                uptime: 365,
                            },
                        },
                    },
                ],
            },
        },
    ],
};
