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
