/**
 * 配置接口定义
 * 提供类型安全的配置访问
 */
export interface AppConfig {
  // 应用配置
  nodeEnv: string
  port: number
  isDevelopment: boolean
  isProduction: boolean
  isTest: boolean

  // GraphQL 配置
  graphql: {
    inlineTrace: boolean
    sandboxEnabled: boolean
    introspection: boolean
    csrfPrevention: boolean
  }

  // CORS 配置
  cors: {
    origin: string | boolean | string[]
    credentials: boolean
  }
}
