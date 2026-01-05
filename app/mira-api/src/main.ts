import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.ts'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // 启用 CORS
  app.enableCors({
    origin: true,
    credentials: true,
  })

  // 设置全局前缀（可选）
  // app.setGlobalPrefix('api')

  const port = process.env.PORT ?? 3000
  await app.listen(port)

  console.log(`🚀 Application is running on: http://localhost:${port}`)
  console.log(`📊 GraphQL Playground: http://localhost:${port}/graphql`)
}
bootstrap()
