import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.ts'
import { AppConfigService } from './config/config.service.ts'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // 获取配置服务
  const configService = app.get(AppConfigService)
  const config = configService.config

  // 启用 CORS（使用配置）
  app.enableCors({
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  })

  // 设置全局前缀（可选）
  // app.setGlobalPrefix('api')

  // 使用配置的端口
  const port = config.port
  await app.listen(port)

  console.log(`🚀 Application is running on: http://localhost:${port}`)
  console.log(`📊 GraphQL Playground: http://localhost:${port}/graphql`)
  console.log(`🌍 Environment: ${config.nodeEnv}`)
}
bootstrap()
