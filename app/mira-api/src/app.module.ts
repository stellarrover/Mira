import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo'
import { Module } from '@nestjs/common'
import { GraphQLModule } from '@nestjs/graphql'
import { ThrottlerModule } from '@nestjs/throttler'
import { ClsModule } from 'nestjs-cls'
import {
  AcceptLanguageResolver,
  GraphQLWebsocketResolver,
  HeaderResolver,
  I18nModule,
  QueryResolver,
} from 'nestjs-i18n'
import { AppConfigModule } from './config/config.module.ts'
import { GqlConfigService } from './config/services/gql.config.service.ts'
import { I18nConfigService } from './config/services/i18n.config.service.ts'
import { ThrottlerConfigService } from './config/services/throttler.config.service.ts'
import { UsersModule } from './users/users.module.ts'

@Module({
  imports: [
    // 配置模块应该在所有其他模块之前导入
    // 因为它是全局模块，其他模块可以直接使用 ConfigService
    AppConfigModule,
    /**
     * GraphQL 模块配置 (Code-first 模式)
     * @see https://docs.nestjs.com/graphql/quick-start#code-first
     * @see https://docs.nestjs.com/graphql/quick-start#async-configuration
     */
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      imports: [AppConfigModule],
      useExisting: GqlConfigService,
      driver: ApolloDriver,
    }),
    /**
     * I18n 模块配置
     * @see https://nestjs-i18n.com/
     */
    I18nModule.forRootAsync({
      imports: [AppConfigModule],
      useExisting: I18nConfigService,
      resolvers: [
        GraphQLWebsocketResolver,
        { use: QueryResolver, options: ['lang'] },
        AcceptLanguageResolver,
        new HeaderResolver(['x-lang']),
      ],
    }),
    /**
     * Cls 模块配置
     * @see https://papooch.github.io/nestjs-cls
     */
    ClsModule.forRoot({
      global: true,
      middleware: { mount: false },
    }),
    /**
     * Throttler 模块配置（限流）
     * @see https://docs.nestjs.com/security/rate-limiting
     */
    ThrottlerModule.forRootAsync({
      imports: [AppConfigModule],
      useExisting: ThrottlerConfigService,
    }),
    UsersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
