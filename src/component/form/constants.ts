export const PREFIX_ORDER = 0;
export const FIELD_ITEM_ORDER = 100;
export const SUFFIX_ORDER = 200;
export const CLEAR_BTN_ORDER = 300;
export const EYE_BTN_ORDER = 400;
export const STEP_UP_ORDER = 500;
export const STEP_DOWN_ORDER = 501;
export const STEPS_ORDER = 600;
export const DROPDOWN_ICON_ORDER = 600;
export const STRENGTH_ORDER = 5;

export const LABEL_POSITION_MAP: Record<string, string> = {
    top: 'q-formfield--top',
    left: 'q-formfield--left',
    right: 'q-formfield--right',
};

export const REQUIRED_ERROR_MESSAGE = '此字段为必填项';

/** number-input 允许输入的单字符（数字/小数点/正负号），keydown 拦截与 input 清理共用 */
export const NUMERIC_CHAR_PATTERN = /^[\d.+-]$/;
/** number-input value 中非法字符的清理正则（兜底粘贴/输入法） */
export const NUMERIC_VALUE_CLEAN_PATTERN = /[^\d.+-]/g;

/** fieldBody 内部控件 item 的 action 标识（domEvents click 委托经 fieldBody.[items] 分发） */
export const FIELD_ACTION = {
    SWITCH_TOGGLE: 'toggle',
    CLEAR: 'clear',
    EYE_TOGGLE: 'eye-toggle',
    STEP: 'step',
    SELECT_PANEL: 'panel',
    SELECT_ALL: 'select-all',
    DROPDOWN_TOGGLE: 'dropdown-toggle',
} as const;

/** 验证错误码到可读消息的映射 */
export const VALIDATION_ERROR_MESSAGES: Record<string, (params?: Record<string, any>) => string> = {
    VALIDATION_REQUIRED: () => '此字段为必填项',
    VALIDATION_TYPE_MISMATCH: (p) => `类型不匹配，期望 ${p?.expectedType ?? '未知类型'}`,
    VALIDATION_INVALID_VALUE: (p) => `无效值：${p?.value ?? ''}`,
    VALIDATION_TOO_SMALL: (p) => `值不能小于 ${p?.min ?? ''}`,
    VALIDATION_TOO_LARGE: (p) => `值不能大于 ${p?.max ?? ''}`,
    VALIDATION_OUT_OF_RANGE: (p) => `值必须在 ${p?.min ?? ''} 到 ${p?.max ?? ''} 之间`,
    VALIDATION_INVALID_FORMAT: (p) => `格式无效，期望 ${p?.format ?? '正确'} 格式`,
    VALIDATION_PATTERN_MISMATCH: (p) => `不匹配预期格式`,
    VALIDATION_NOT_ALLOWED: (p) => `不允许的值`,
    VALIDATION_MISSING_FIELD: (p) => `缺少必填字段：${p?.field ?? ''}`,
    VALIDATION_DUPLICATE: (p) => `重复值：${p?.value ?? ''}`,
    VALIDATION_CONDITION_FAILED: (p) => `条件验证失败`,
    VALIDATION_CUSTOM: (p) => p?.message ?? '验证失败',
    VALIDATION_PASSWORD_TOO_SHORT: (p) => `密码长度不能少于 ${p?.minLength ?? ''} 位`,
    VALIDATION_PASSWORD_MISSING_UPPERCASE: () => '密码必须包含大写字母',
    VALIDATION_PASSWORD_MISSING_LOWERCASE: () => '密码必须包含小写字母',
    VALIDATION_PASSWORD_MISSING_DIGIT: () => '密码必须包含数字',
    VALIDATION_PASSWORD_MISSING_SPECIAL: () => '密码必须包含特殊字符',
};

/** 格式化验证错误为可读消息 */
export function formatValidationError(error: { code: string; params?: Record<string, any> }): string {
    const formatter = VALIDATION_ERROR_MESSAGES[error.code];
    return formatter ? formatter(error.params) : error.code;
}

/** 密码强度标签文本（0-4 级） */
export const PASSWORD_STRENGTH_LABELS: Record<number, string> = {
    0: '',
    1: '弱',
    2: '中',
    3: '强',
    4: '极强',
};
