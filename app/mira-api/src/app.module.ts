import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo'
import { Module } from '@nestjs/common'
import { GraphQLModule } from '@nestjs/graphql'
import { AppConfigModule } from './config/config.module.ts'
import { GqlConfigService } from './config/services/gql.config.service.ts'
import { UsersModule } from './users/users.module.ts'

@Module({
  imports: [
    // 配置模块应该在所有其他模块之前导入
    // 因为它是全局模块，其他模块可以直接使用 ConfigService
    AppConfigModule,
    /**
     * Code-first 模式：从 TypeScript 装饰器自动生成 GraphQL Schema
     * @see https://docs.nestjs.com/graphql/quick-start#code-first
     *
     * 使用 useExisting 复用已存在的配置 provider，而不是创建私有副本
     * 这是 NestJS 官方推荐的做法
     * @see https://docs.nestjs.com/graphql/quick-start#async-configuration
     */
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      // 导入包含 GqlConfigService 的模块
      imports: [AppConfigModule],
      // 使用 useExisting 复用已存在的 GraphQLConfigService 实例
      // 这样不会创建私有副本，更符合依赖注入的最佳实践
      useExisting: GqlConfigService,
    }),
    UsersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
