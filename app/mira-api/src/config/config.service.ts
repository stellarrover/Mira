import { Injectable } from '@nestjs/common'
import { ConfigService as NestConfigService } from '@nestjs/config'
import type { AppConfig } from './config.interface.ts'

/**
 * 配置服务
 * 提供类型安全的配置访问方法
 * 这是 NestJS 官方推荐的方式
 */
@Injectable()
export class AppConfigService {
  constructor(private readonly configService: NestConfigService) {}

  /**
   * 获取完整的应用配置
   */
  get config(): AppConfig {
    return {
      nodeEnv: this.configService.get<string>('NODE_ENV', 'development'),
      port: this.configService.get<number>('PORT', 3000),
      isDevelopment: this.configService.get<string>('NODE_ENV') === 'development',
      isProduction: this.configService.get<string>('NODE_ENV') === 'production',
      isTest: this.configService.get<string>('NODE_ENV') === 'test',

      graphql: {
        inlineTrace: this.configService.get<boolean>('GRAPHQL_INLINE_TRACE', false),
        sandboxEnabled: this.configService.get<boolean>('GRAPHQL_SANDBOX_ENABLED', false),
        introspection: this.configService.get<boolean>('GRAPHQL_INTROSPECTION', false),
        csrfPrevention: this.configService.get<boolean>('GRAPHQL_CSRF_PREVENTION', true),
      },

      cors: {
        origin: this.parseCorsOrigin(this.configService.get<string>('CORS_ORIGIN', '*')),
        credentials: this.configService.get<boolean>('CORS_CREDENTIALS', true),
      },
    }
  }

  /**
   * 解析 CORS origin 配置
   * 支持字符串、布尔值或逗号分隔的字符串数组
   */
  private parseCorsOrigin(origin: string | undefined): string | boolean | string[] {
    if (!origin || origin === '*') {
      return true
    }

    // 如果是 'true' 或 'false' 字符串，转换为布尔值
    if (origin === 'true') {
      return true
    }
    if (origin === 'false') {
      return false
    }

    // 如果是逗号分隔的多个 origin，返回数组
    if (origin.includes(',')) {
      return origin.split(',').map((o) => o.trim())
    }

    return origin
  }

  /**
   * 便捷方法：获取单个配置值
   */
  get<T = any>(key: string): T | undefined
  get<T = any>(key: string, defaultValue: T): T
  get<T = any>(key: string, defaultValue?: T): T | undefined {
    if (defaultValue !== undefined) {
      return this.configService.get<T>(key, defaultValue) as T
    }
    return this.configService.get<T>(key) as T | undefined
  }
}
