import { ApolloServerPluginInlineTrace } from '@apollo/server/plugin/inlineTrace'
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default'
import { type ApolloDriverConfig } from '@nestjs/apollo'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { GqlOptionsFactory } from '@nestjs/graphql'

/**
 * GraphQL 配置服务
 * 实现 GqlOptionsFactory 接口，提供 GraphQL 模块的配置选项
 *
 * 使用 useExisting 的好处：
 * 1. 复用已存在的配置实例，避免创建私有副本
 * 2. 配置可以在多个地方共享
 * 3. 更符合 NestJS 的依赖注入最佳实践
 *
 * @see https://docs.nestjs.com/graphql/quick-start#async-configuration
 */
@Injectable()
export class GqlConfigService implements GqlOptionsFactory<ApolloDriverConfig> {
  constructor(private readonly configService: ConfigService) {}

  /**
   * 创建 GraphQL 配置选项
   * 实现 GqlOptionsFactory 接口要求的方法
   */
  createGqlOptions(): ApolloDriverConfig {
    const plugins = []

    // 根据环境变量决定是否启用 Apollo Sandbox（默认禁用，生产环境安全）
    if (this.configService.get<boolean>('GRAPHQL_SANDBOX_ENABLED', false)) {
      plugins.push(ApolloServerPluginLandingPageLocalDefault())
    }

    // 根据环境变量决定是否启用 inline trace 插件
    // 注意：启用此插件可能会泄露服务器性能信息（如每个字段的执行时间）
    if (this.configService.get<boolean>('GRAPHQL_INLINE_TRACE', false)) {
      plugins.push(ApolloServerPluginInlineTrace())
    }

    return {
      //   driver: ApolloDriver,
      playground: false,
      // 禁用内省（introspection），防止客户端查询 GraphQL schema 结构
      // 生产环境建议禁用，开发环境可根据需要启用
      introspection: this.configService.get<boolean>('GRAPHQL_INTROSPECTION', false),
      // CSRF 保护（默认启用，生产环境建议保持启用）
      // 开发环境如需访问 Sandbox，可设置为 false
      csrfPrevention: this.configService.get<boolean>('GRAPHQL_CSRF_PREVENTION', true),
      // @ts-expect-error - Apollo Server v5 ESM/CJS type conflict
      plugins,
      // 代码优先：使用内存中的 schema，不生成文件
      autoSchemaFile: true,
      sortSchema: true,
    }
  }
}
