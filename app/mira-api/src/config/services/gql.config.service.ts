import { ApolloServerPluginInlineTrace } from '@apollo/server/plugin/inlineTrace'
import {
  ApolloServerPluginLandingPageLocalDefault,
  ApolloServerPluginLandingPageProductionDefault,
} from '@apollo/server/plugin/landingPage/default'
import { type ApolloDriverConfig } from '@nestjs/apollo'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { GqlOptionsFactory } from '@nestjs/graphql'

/**
 * GraphQL 配置服务
 *
 * 该类实现了 GqlOptionsFactory 接口，负责为 NestJS GraphQL 模块提供配置选项。
 * 通过实现该接口，可以在运行时动态生成 GraphQL 配置，而不是使用静态配置。
 *
 * 主要功能：
 * 1. 根据环境变量动态配置 GraphQL 服务器选项
 * 2. 管理 Apollo Server 插件（如 Sandbox、性能追踪等）
 * 3. 控制 GraphQL 的安全特性（CSRF 保护、内省等）
 * 4. 配置 GraphQL 订阅功能
 *
 * 使用 useExisting 的好处：
 * 1. 复用已存在的配置实例，避免创建私有副本
 * 2. 配置可以在多个地方共享，保持一致性
 * 3. 更符合 NestJS 的依赖注入最佳实践
 * 4. 便于测试和模拟
 *
 * 在 app.module.ts 中的使用示例：
 * ```typescript
 * GraphQLModule.forRootAsync({
 *   useExisting: GqlConfigService,
 * })
 * ```
 *
 * @see https://docs.nestjs.com/graphql/quick-start#async-configuration
 * @see https://docs.nestjs.com/techniques/configuration
 */
@Injectable()
export class GqlConfigService implements GqlOptionsFactory<ApolloDriverConfig> {
  /**
   * 构造函数
   * 通过依赖注入获取 ConfigService 实例，用于读取环境变量
   *
   * @param configService - NestJS 配置服务，用于访问环境变量和配置值
   */
  constructor(private readonly configService: ConfigService) {}

  /**
   * 创建 GraphQL 配置选项
   *
   * 这是 GqlOptionsFactory 接口要求实现的核心方法。
   * 该方法根据环境变量动态生成 GraphQL 服务器的配置选项。
   *
   * 配置流程：
   * 1. 初始化插件数组
   * 2. 根据环境变量条件性地添加插件
   * 3. 返回完整的 ApolloDriverConfig 配置对象
   *
   * @returns {ApolloDriverConfig} Apollo Server 驱动配置对象，包含所有 GraphQL 服务器选项
   */
  createGqlOptions(): ApolloDriverConfig {
    /**
     * 插件数组
     * 用于存储 Apollo Server 插件，插件可以扩展服务器功能
     * 例如：开发工具、性能监控、错误处理等
     */
    const plugins = []

    /**
     * Apollo 着陆页插件配置
     *
     * 根据环境自动选择：
     * - 开发环境：使用 Apollo Sandbox（本地开发工具）
     * - 生产环境：使用 Apollo Explorer 或标准着陆页
     *
     * 环境变量：
     * - GRAPHQL_SANDBOX_ENABLED: 是否启用开发环境 Sandbox（默认：false）
     *   - 仅在非生产环境生效
     * - GRAPHQL_LANDING_PAGE_ENABLED: 是否启用生产环境着陆页（默认：false）
     *   - 仅在生产环境生效
     * - APOLLO_GRAPH_REF: Apollo Graph Ref（格式：graph-id@variant）
     *   - 如果提供且 GRAPHQL_LANDING_PAGE_ENABLED=true，将使用嵌入的 Apollo Explorer
     *   - 如果未提供，将使用非嵌入的标准着陆页
     */
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development')
    const isProduction = nodeEnv === 'production'

    if (isProduction) {
      // 生产环境：使用 Apollo Explorer
      const landingPageEnabled = this.configService.get<boolean>('GRAPHQL_LANDING_PAGE_ENABLED', false)
      const graphRef = this.configService.get<string | undefined>('APOLLO_GRAPH_REF')

      if (landingPageEnabled) {
        // 如果提供了 graphRef，使用嵌入的 Explorer；否则使用非嵌入的着陆页
        if (graphRef) {
          plugins.push(
            ApolloServerPluginLandingPageProductionDefault({
              embed: true,
              graphRef,
            })
          )
        } else {
          plugins.push(
            ApolloServerPluginLandingPageProductionDefault({
              embed: false,
            })
          )
        }
      }
    } else {
      // 开发环境：使用 Apollo Sandbox
      if (this.configService.get<boolean>('GRAPHQL_SANDBOX_ENABLED', false)) {
        plugins.push(
          ApolloServerPluginLandingPageLocalDefault({
            embed: true,
          })
        )
      }
    }

    /** Inline Trace 插件配置 */
    if (this.configService.get<boolean>('GRAPHQL_INLINE_TRACE', false)) {
      plugins.push(ApolloServerPluginInlineTrace())
    }

    /**
     * 返回完整的 GraphQL 配置对象
     * 包含所有 Apollo Server 和 NestJS GraphQL 的配置选项
     */
    return {
      /**
       * Apollo Driver 配置
       * 注意：driver 选项通常在 GraphQLModule.forRootAsync() 中配置
       * 这里注释掉是因为在模块注册时已经指定了驱动类型
       */
      //   driver: ApolloDriver,

      /**
       * GraphQL Playground 配置
       *
       * Playground 是旧版本的 GraphQL IDE，已被 Apollo Sandbox 取代。
       * 设置为 false 表示禁用 Playground，使用 Apollo Sandbox 替代。
       *
       * 值：false（已禁用）
       */
      playground: false,

      /**
       * GraphQL 内省（Introspection）配置
       *
       * 内省功能允许客户端查询 GraphQL schema 的结构信息，包括：
       * - 可用的类型、字段、查询和变更
       * - 字段的类型、参数、描述等元数据
       *
       * 安全考虑：
       * - 生产环境建议禁用（false），防止暴露 API 结构
       * - 开发环境可以启用（true），方便使用 GraphQL 工具
       * - 禁用后，客户端无法自动发现 schema，但手动构建的查询仍可正常工作
       *
       * 环境变量：GRAPHQL_INTROSPECTION
       * 默认值：false（禁用）
       */
      introspection: this.configService.get<boolean>('GRAPHQL_INTROSPECTION', false),

      /**
       * CSRF（跨站请求伪造）保护配置
       *
       * CSRF 保护可以防止恶意网站代表用户执行 GraphQL 操作。
       * 当启用时，GraphQL 服务器会要求请求包含特定的 CSRF token。
       *
       * 安全建议：
       * - 生产环境强烈建议启用（true）
       * - 开发环境如果使用 Apollo Sandbox，可能需要禁用（false）
       * - 某些客户端（如 Postman）可能需要额外配置才能通过 CSRF 检查
       *
       * 环境变量：GRAPHQL_CSRF_PREVENTION
       * 默认值：true（启用）
       */
      csrfPrevention: this.configService.get<boolean>('GRAPHQL_CSRF_PREVENTION', true),

      /**
       * Apollo Server 插件数组
       *
       * 插件可以扩展 Apollo Server 的功能，例如：
       * - 开发工具（Sandbox）
       * - 性能监控（Inline Trace）
       * - 日志记录
       * - 错误处理
       * - 缓存控制等
       *
       * 注意：使用 @ts-expect-error 是因为 Apollo Server v5 存在 ESM/CJS 类型冲突
       * 这是已知的类型定义问题，不影响运行时功能
       */
      // @ts-expect-error - Apollo Server v5 ESM/CJS type conflict
      plugins,

      /**
       * 自动生成 Schema 文件配置
       *
       * 当设置为 true 时，NestJS 会在内存中自动生成 GraphQL schema，
       * 而不是将 schema 写入文件系统。
       *
       * 代码优先（Code-First）模式：
       * - 使用 TypeScript 装饰器（@ObjectType、@Field 等）定义 schema
       * - Schema 在运行时从代码中自动生成
       * - 无需手动维护 .graphql 或 .gql 文件
       *
       * 值：true（使用内存中的 schema）
       */
      autoSchemaFile: true,

      /**
       * Schema 排序配置
       *
       * 当设置为 true 时，生成的 GraphQL schema 中的类型、字段等会按字母顺序排序。
       * 这可以确保 schema 的输出是确定性的，便于版本控制和比较。
       *
       * 好处：
       * - 生成的 schema 输出一致，不受代码顺序影响
       * - 便于 Git diff 查看 schema 变更
       * - 提高可读性
       *
       * 值：true（启用排序）
       */
      sortSchema: true,

      /**
       * GraphQL 订阅（Subscriptions）配置
       *
       * 订阅功能允许客户端通过 WebSocket 实时接收 GraphQL 数据更新。
       * 这对于需要实时数据的应用场景非常有用，如聊天、通知、实时监控等。
       *
       * graphql-ws 协议：
       * - 使用 'graphql-ws' 协议实现 WebSocket 订阅
       * - 这是 GraphQL over WebSocket 的现代标准协议
       * - 替代了旧的 subscriptions-transport-ws 协议
       *
       * 配置说明：
       * - 'graphql-ws': true 表示启用 graphql-ws 协议支持
       * - 客户端需要使用兼容 graphql-ws 的库（如 graphql-ws）
       *
       * 值：{ 'graphql-ws': true }（启用 graphql-ws 协议）
       */
      subscriptions: {
        'graphql-ws': true,
      },

      /**
       * GraphQL 上下文（Context）配置
       *
       * Context 是每个 GraphQL 请求的上下文对象，可以包含：
       * - 用户认证信息（如 JWT token、用户对象）
       * - 数据库连接
       * - 请求相关的元数据
       * - 日志记录器等
       *
       * 当前配置：
       * - 直接返回传入的上下文对象，不做任何转换
       * - 这是一个简单的透传配置
       * - 可以根据需要扩展，添加用户信息、数据库连接等
       *
       * 使用示例：
       * ```typescript
       * // 在 resolver 中使用
       * @Query(() => User)
       * getUser(@Context() ctx: any) {
       *   // 可以访问 ctx 中的信息
       *   return this.userService.findOne(ctx.userId);
       * }
       * ```
       *
       * 注意：使用 @ts-expect-error 是因为类型定义问题
       *
       * @ts-expect-error
       */
      // @ts-expect-error
      context: (ctx) => ctx,

      /**
       * GraphQL 端点路径配置
       *
       * 指定 GraphQL API 的 HTTP 端点路径。
       * 客户端需要通过此路径发送 GraphQL 查询、变更和订阅请求。
       *
       * 默认路径：/graphql
       * - 查询和变更：POST /graphql
       * - 订阅：WebSocket 连接也会使用此路径
       *
       * 可以自定义为其他路径，如：
       * - /api/graphql
       * - /gql
       * - /graphql-api
       *
       * 值：'/graphql'（默认路径）
       */
      path: '/graphql',

      /**
       * 安装订阅处理器配置
       *
       * 如果启用，将自动注册 "subscriptions-transport-ws" 处理器。
       * 注意：subscriptions-transport-ws 是旧协议，推荐使用 graphql-ws（已在 subscriptions 中配置）
       *
       * 类型：boolean
       * 默认值：undefined
       */
      // installSubscriptionHandlers?: boolean

      /**
       * GraphiQL 配置
       *
       * GraphiQL 是一个 GraphQL IDE，可以作为 Apollo Sandbox 的替代方案。
       * 可以设置为 true 启用默认配置，或传入 GraphiQLOptions 对象进行自定义配置。
       *
       * 类型：boolean | GraphiQLOptions
       * 默认值：undefined
       *
       * 示例：
       * graphiql: true  // 启用默认配置
       * graphiql: { endpoint: '/graphql' }  // 自定义配置
       */
      // graphiql?: boolean | GraphiQLOptions

      /**
       * 自动转换 HTTP 错误配置
       *
       * 如果启用，将注册一个全局拦截器，自动将 NestJS 的 HttpException 实例
       * 映射为相应的 Apollo 错误格式。
       *
       * 类型：boolean
       * 默认值：true
       */
      // autoTransformHttpErrors?: boolean

      /**
       * 错误格式化函数
       *
       * 自定义错误格式化逻辑，用于统一错误响应格式。
       * 可以用于隐藏敏感信息、统一错误结构等。
       *
       * 类型：(error: GraphQLError) => GraphQLFormattedError
       * 默认值：undefined
       *
       * 示例：
       * formatError: (error) => {
       *   // 隐藏内部错误详情
       *   if (error.originalError) {
       *     return new GraphQLError('Internal server error')
       *   }
       *   return error
       * }
       */
      // formatError?: (error: GraphQLError) => GraphQLFormattedError

      /**
       * 响应格式化函数
       *
       * 自定义响应格式化逻辑，可以在返回响应前修改响应数据。
       * 可以用于添加响应头、修改响应结构等。
       *
       * 类型：(response: GraphQLResponse) => GraphQLResponse
       * 默认值：undefined
       *
       * 示例：
       * formatResponse: (response) => {
       *   // 添加自定义响应头
       *   response.http.headers.set('X-Custom-Header', 'value')
       *   return response
       * }
       */
      // formatResponse?: (response: GraphQLResponse) => GraphQLResponse

      /**
       * 日志记录器配置
       *
       * 配置 Apollo Server 的日志记录器。
       * 可以用于控制日志级别、日志格式等。
       *
       * 类型：Logger | LogLevel
       * 默认值：undefined（使用默认日志）
       *
       * 示例：
       * logger: console  // 使用 console
       * logger: 'warn'   // 只记录警告和错误
       */
      // logger?: Logger | LogLevel

      /**
       * 调试模式配置
       *
       * 启用调试模式，输出更详细的错误信息。
       * 生产环境建议禁用，开发环境可以启用。
       *
       * 类型：boolean
       * 默认值：undefined
       */
      // debug?: boolean

      /**
       * 缓存配置
       *
       * 配置 Apollo Server 的缓存策略。
       * 可以用于配置查询结果缓存、解析器缓存等。
       *
       * 类型：CacheOptions
       * 默认值：undefined
       */
      // cache?: CacheOptions

      /**
       * 持久化查询配置
       *
       * 配置 Apollo Server 的持久化查询（Persisted Queries）功能。
       * 持久化查询允许客户端发送查询哈希而不是完整查询，减少网络流量。
       *
       * 类型：PersistedQueryOptions
       * 默认值：undefined
       */
      // persistedQueries?: PersistedQueryOptions

      /**
       * CORS 配置
       *
       * 配置跨域资源共享（CORS）设置。
       * 可以指定允许的源、方法、头部等。
       *
       * 类型：CorsOptions | boolean
       * 默认值：undefined
       *
       * 示例：
       * cors: true  // 启用默认 CORS
       * cors: {
       *   origin: ['https://example.com'],
       *   credentials: true
       * }
       */
      // cors?: CorsOptions | boolean

      /**
       * 允许批量 HTTP 请求配置
       *
       * 如果启用，允许客户端在单个 HTTP 请求中发送多个 GraphQL 操作。
       * 可以提高性能，但需要客户端支持。
       *
       * 类型：boolean
       * 默认值：undefined
       */
      allowBatchedHttpRequests: true,

      /**
       * Schema 类型路径配置（Schema-First 模式）
       *
       * 指定 GraphQL schema 文件的路径。
       * 仅在 Schema-First 模式下使用（与 autoSchemaFile 互斥）。
       *
       * 类型：string[]
       * 默认值：undefined
       *
       * 示例：
       * typePaths: ['./**\/*.graphql']
       */
      // typePaths?: string[]

      /**
       * Schema 转换函数
       *
       * 在生成 schema 后应用转换函数，可以修改生成的 schema。
       *
       * 类型：(schema: GraphQLSchema) => GraphQLSchema | Promise<GraphQLSchema>
       * 默认值：undefined
       */
      // transformSchema?: (schema: GraphQLSchema) => GraphQLSchema | Promise<GraphQLSchema>

      /**
       * TypeScript 定义文件输出配置
       *
       * 配置生成的 TypeScript 类型定义文件的路径。
       * 可以用于生成客户端类型定义。
       *
       * 类型：OutputOptions
       * 默认值：undefined
       *
       * 示例：
       * definitions: {
       *   path: join(process.cwd(), 'src/graphql.schema.ts')
       * }
       */
      // definitions?: OutputOptions

      /**
       * 包含的文件/目录模式
       *
       * 指定哪些文件或目录应该被包含在 schema 生成中。
       * 使用 glob 模式匹配。
       *
       * 类型：string[]
       * 默认值：undefined
       *
       * 示例：
       * include: [join(__dirname, '**', '*.resolver.ts')]
       */
      // include?: string[]

      /**
       * 排除的文件/目录模式
       *
       * 指定哪些文件或目录应该被排除在 schema 生成之外。
       * 使用 glob 模式匹配。
       *
       * 类型：string[]
       * 默认值：undefined
       *
       * 示例：
       * exclude: ['**\/*.spec.ts']
       */
      // exclude?: string[]

      /**
       * 解析器验证选项
       *
       * 配置解析器验证选项，用于验证解析器的正确性。
       *
       * 类型：ResolverValidationOptions
       * 默认值：undefined
       */
      // resolverValidationOptions?: ResolverValidationOptions

      /**
       * 指令解析器配置
       *
       * 配置自定义指令的解析器。
       *
       * 类型：DirectiveResolvers
       * 默认值：undefined
       */
      // directiveResolvers?: DirectiveResolvers

      /**
       * 字段解析器增强器配置
       *
       * 配置字段解析器的增强选项，如日志记录、错误处理等。
       *
       * 类型：('interceptors' | 'guards' | 'filters')[]
       * 默认值：undefined
       */
      // fieldResolverEnhancers?: ('interceptors' | 'guards' | 'filters')[]
    }
  }
}
