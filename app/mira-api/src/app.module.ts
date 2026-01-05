import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default'
import type { ApolloDriverConfig } from '@nestjs/apollo'
import { ApolloDriver } from '@nestjs/apollo'
import { Module } from '@nestjs/common'
import { GraphQLModule } from '@nestjs/graphql'
import { UsersModule } from './users/users.module.ts'

@Module({
  imports: [
    /**
     * Code-first 模式：从 TypeScript 装饰器自动生成 GraphQL Schema
     * @see https://docs.nestjs.com/graphql/quick-start#code-first
     */
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      playground: false,
      // @ts-expect-error - Apollo Server v5 ESM/CJS type conflict with NestJS
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      // 代码优先：使用内存中的 schema，不生成文件
      autoSchemaFile: true,
      sortSchema: true,
    }),
    UsersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
