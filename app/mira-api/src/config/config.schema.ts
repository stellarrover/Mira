/**
 * 配置模式定义
 * 使用 Joi 进行环境变量验证（可选，但推荐用于生产环境）
 * 这里定义所有环境变量的验证规则
 */
export const configSchema = {
  // 应用配置
  NODE_ENV: {
    type: 'string',
    enum: ['development', 'production', 'test'],
    default: 'development',
  },
  PORT: {
    type: 'number',
    default: 3000,
  },

  // GraphQL 配置
  GRAPHQL_INLINE_TRACE: {
    type: 'boolean',
    default: false,
  },
  GRAPHQL_SANDBOX_ENABLED: {
    type: 'boolean',
    default: false,
  },
  GRAPHQL_INTROSPECTION: {
    type: 'boolean',
    default: false,
  },
  GRAPHQL_CSRF_PREVENTION: {
    type: 'boolean',
    default: true,
  },

  // CORS 配置
  CORS_ORIGIN: {
    type: 'string',
    default: '*',
  },
  CORS_CREDENTIALS: {
    type: 'boolean',
    default: true,
  },
} as const
