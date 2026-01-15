import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { ThrottlerModuleOptions, ThrottlerOptionsFactory } from '@nestjs/throttler'

/**
 * Throttler 配置服务
 *
 * 该类实现了 ThrottlerOptionsFactory 接口，负责为 NestJS Throttler 模块提供配置选项。
 * 通过实现该接口，可以在运行时动态生成 Throttler 配置，而不是使用静态配置。
 *
 * 主要功能：
 * 1. 根据环境变量动态配置限流选项
 * 2. 管理请求限制（limit）和时间窗口（ttl）
 * 3. 控制限流存储方式
 *
 * 使用 useExisting 的好处：
 * 1. 复用已存在的配置实例，避免创建私有副本
 * 2. 配置可以在多个地方共享，保持一致性
 * 3. 更符合 NestJS 的依赖注入最佳实践
 * 4. 便于测试和模拟
 *
 * 在 app.module.ts 中的使用示例：
 * ```typescript
 * ThrottlerModule.forRootAsync({
 *   imports: [AppConfigModule],
 *   useExisting: ThrottlerConfigService,
 * })
 * ```
 *
 * @see https://docs.nestjs.com/security/rate-limiting
 */
@Injectable()
export class ThrottlerConfigService implements ThrottlerOptionsFactory {
  /**
   * 构造函数
   * 通过依赖注入获取 ConfigService 实例，用于读取环境变量
   *
   * @param configService - NestJS 配置服务，用于访问环境变量和配置值
   */
  constructor(private readonly configService: ConfigService) {}

  /**
   * 创建 Throttler 配置选项
   *
   * 这是 ThrottlerOptionsFactory 接口要求实现的核心方法。
   * 该方法根据环境变量动态生成 Throttler 的配置选项。
   *
   * 配置说明：
   * - limit: 在时间窗口内允许的最大请求数
   * - ttl: 时间窗口的长度（以秒为单位）
   *
   * 环境变量：
   * - THROTTLE_LIMIT: 请求限制数，默认为 10
   * - THROTTLE_TTL: 时间窗口（秒），默认为 60
   *
   * @returns {ThrottlerModuleOptions} Throttler 配置对象
   */
  createThrottlerOptions(): ThrottlerModuleOptions {
    return {
      /**
       * 限流配置
       *
       * 每个配置对象定义了一个限流规则：
       * - limit: 在 ttl 秒内允许的最大请求数
       * - ttl: 时间窗口的长度（以秒为单位）
       *
       * 示例：
       * - { limit: 10, ttl: 60 } 表示在 60 秒内最多允许 10 个请求
       * - { limit: 100, ttl: 3600 } 表示在 1 小时内最多允许 100 个请求
       *
       * 可以配置多个规则，Throttler 会应用最严格的规则。
       */
      throttlers: [
        {
          /**
           * 请求限制数
           *
           * 在时间窗口内允许的最大请求数。
           * 超过此限制的请求将被拒绝，返回 429 Too Many Requests 错误。
           *
           * 环境变量：THROTTLE_LIMIT
           * 默认值：10
           * 类型：number
           */
          limit: this.configService.get<number>('THROTTLE_LIMIT', 10),

          /**
           * 时间窗口（Time To Live）
           *
           * 限流的时间窗口长度，以秒为单位。
           * 在此时间窗口内，请求数不能超过 limit。
           *
           * 环境变量：THROTTLE_TTL
           * 默认值：60（1 分钟）
           * 类型：number（秒）
           */
          ttl: this.configService.get<number>('THROTTLE_TTL', 60),
        },
      ],

      /**
       * 存储配置（可选）
       *
       * 默认使用内存存储，适合单实例应用。
       * 对于多实例应用，可以使用 Redis 等外部存储。
       *
       * 类型：ThrottlerStorage
       * 默认值：undefined（使用内存存储）
       *
       * 示例（使用 Redis）：
       * ```typescript
       * import { ThrottlerStorageRedisService } from 'nestjs-throttler-storage-redis'
       *
       * storage: new ThrottlerStorageRedisService({
       *   host: 'localhost',
       *   port: 6379,
       * })
       * ```
       */
      // storage: undefined,

      /**
       * 错误消息配置（可选）
       *
       * 当请求被限流时返回的错误消息。
       * 如果不提供，将使用默认消息。
       *
       * 类型：string
       * 默认值：'ThrottlerException: Too Many Requests'
       */
      // errorMessage: '请求过于频繁，请稍后再试',

      /**
       * 限流器名称配置（可选）
       *
       * 用于标识不同的限流器实例。
       * 在多个限流器配置时使用。
       *
       * 类型：string
       * 默认值：'default'
       */
      // name: 'default',

      /**
       * 忽略用户代理配置（可选）
       *
       * 是否忽略用户代理（User-Agent）在限流计算中。
       * 如果为 true，所有请求将共享同一个限流计数器。
       *
       * 类型：boolean
       * 默认值：false
       */
      // ignoreUserAgents: false,

      /**
       * 跳过成功请求配置（可选）
       *
       * 是否只对失败的请求进行限流。
       * 如果为 true，只有失败的请求会被计入限流。
       *
       * 类型：boolean
       * 默认值：false
       */
      // skipIf: (context) => false,
    }
  }
}
