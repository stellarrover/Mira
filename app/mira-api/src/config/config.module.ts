import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { ApiConfigService } from './services/api.config.service.ts'
import { GqlConfigService } from './services/gql.config.service.ts'
import { I18nConfigService } from './services/i18n.config.service.ts'
import { ThrottlerConfigService } from './services/throttler.config.service.ts'

/**
 * 配置模块
 * 这是 NestJS 官方推荐的配置管理方式
 *
 * 配置加载顺序：
 * 1. .env
 * 2. .env.local (会被 git 忽略，用于本地覆盖)
 * 3. .env.{NODE_ENV}
 * 4. .env.{NODE_ENV}.local
 *
 * 后加载的配置会覆盖先加载的配置
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      // 是否缓存配置（生产环境推荐开启）
      cache: true,
      // 是否全局可用（推荐开启，这样所有模块都可以直接注入 ConfigService）
      isGlobal: true,
      // 环境变量文件路径（相对于项目根目录）
      envFilePath: [
        `.env.${process.env.NODE_ENV || 'development'}.local`,
        `.env.${process.env.NODE_ENV || 'development'}`,
        '.env.local',
        '.env',
      ],
      // 是否忽略环境变量文件缺失的错误
      ignoreEnvFile: false,
      // 是否展开环境变量（将嵌套的 KEY__SUBKEY 展开为对象）
      expandVariables: true,
    }),
  ],
  providers: [ApiConfigService, GqlConfigService, I18nConfigService, ThrottlerConfigService],
  exports: [ApiConfigService, GqlConfigService, I18nConfigService, ThrottlerConfigService],
})
export class AppConfigModule {}
