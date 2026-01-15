import { Injectable } from '@nestjs/common'
import { ConfigService as NestConfigService } from '@nestjs/config'

/**
 * 配置服务
 * 提供类型安全的配置访问方法
 * 这是 NestJS 官方推荐的方式
 */
@Injectable()
export class ApiConfigService {
  constructor(private readonly configService: NestConfigService) {}

  get isDevelopment(): boolean {
    return this.nodeEnv === 'development'
  }

  get corsConfig() {
    const originValue = this.configService.get<string>('CORS_ORIGIN', '*')
    let origin: string | boolean | string[]

    if (!originValue || originValue === '*') {
      origin = true
    } else if (originValue === 'true') {
      // 如果是 'true' 字符串，转换为布尔值
      origin = true
    } else if (originValue === 'false') {
      // 如果是 'false' 字符串，转换为布尔值
      origin = false
    } else if (originValue.includes(',')) {
      // 如果是逗号分隔的多个 origin，返回数组
      origin = originValue.split(',').map((o) => o.trim())
    } else {
      origin = originValue
    }

    return {
      origin,
      credentials: this.configService.get<boolean>('CORS_CREDENTIALS', true),
    }
  }

  get fallbackLanguage(): string {
    return this.configService.get<string>('FALLBACK_LANGUAGE', 'zh-CN')
  }

  get nodeEnv(): string {
    return this.configService.get<string>('NODE_ENV', 'development')
  }

  /**
   * 便捷方法：获取单个配置值
   */
  get<T = string>(key: string): T | undefined
  get<T = string>(key: string, defaultValue: T): T
  get<T = string>(key: string, defaultValue?: T): T | undefined {
    if (defaultValue) {
      return this.configService.get<T>(key, defaultValue)
    }
    return this.configService.get<T>(key)
  }
}
