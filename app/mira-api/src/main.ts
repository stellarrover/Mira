import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.ts'
import { ApiConfigService } from './config/services/api.config.service.ts'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // 获取配置服务
  const configService = app.get(ApiConfigService)
  const corsConfig = configService.corsConfig

  // 启用 CORS（使用配置）
  app.enableCors(corsConfig)

  // 设置全局前缀（可选）
  // app.setGlobalPrefix('api')

  // 使用配置的端口
  const port = configService.get<number>('PORT', 3000)
  await app.listen(port)

  console.log(`🚀 Application is running on: http://localhost:${port}`)
  console.log(`📊 GraphQL Playground: http://localhost:${port}/graphql`)
  console.log(`🌍 Environment: ${configService.nodeEnv}`)
}
bootstrap()
