import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CreateUserInput } from './dto/create-user.input.ts'
import { User } from './entities/user.entity.ts'
import { UsersService } from './users.service.ts'

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => [User], { name: 'users', description: '获取所有用户列表' })
  async findAll(): Promise<User[]> {
    return this.usersService.findAll()
  }

  @Query(() => User, { name: 'user', description: '根据ID获取用户信息', nullable: true })
  async findOne(@Args('id') id: string): Promise<User> {
    return this.usersService.findOne(id)
  }

  @Mutation(() => User, { description: '创建新用户' })
  async createUser(@Args('createUserInput') createUserInput: CreateUserInput): Promise<User> {
    return this.usersService.create(createUserInput)
  }

  @Mutation(() => User, { description: '删除用户' })
  async removeUser(@Args('id') id: string): Promise<User> {
    return this.usersService.remove(id)
  }
}
