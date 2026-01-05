import { Module } from '@nestjs/common'
import { UsersResolver } from './users.resolver.ts'
import { UsersService } from './users.service.ts'

@Module({
  providers: [UsersResolver, UsersService],
  exports: [UsersService],
})
export class UsersModule {}
