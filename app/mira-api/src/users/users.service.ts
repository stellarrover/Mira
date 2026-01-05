import { Injectable, NotFoundException } from '@nestjs/common'
import type { CreateUserInput } from './dto/create-user.input.ts'
import { User } from './entities/user.entity.ts'

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: '1',
      name: 'Alice',
      email: 'alice@example.com',
      avatar: 'https://i.pravatar.cc/150?img=1',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: '2',
      name: 'Bob',
      email: 'bob@example.com',
      avatar: 'https://i.pravatar.cc/150?img=2',
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    },
  ]

  async findAll(): Promise<User[]> {
    return this.users
  }

  async findOne(id: string): Promise<User> {
    const user = this.users.find((u) => u.id === id)
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`)
    }
    return user
  }

  async create(createUserInput: CreateUserInput): Promise<User> {
    const newUser: User = {
      id: String(this.users.length + 1),
      ...createUserInput,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.users.push(newUser)
    return newUser
  }

  async remove(id: string): Promise<User> {
    const userIndex = this.users.findIndex((u) => u.id === id)
    if (userIndex === -1) {
      throw new NotFoundException(`User with ID ${id} not found`)
    }
    const [removedUser] = this.users.splice(userIndex, 1)
    return removedUser
  }
}
