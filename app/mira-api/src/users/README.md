# Users Module

这是一个完整的 GraphQL 用户管理模块示例。

## 结构

```
users/
├── entities/
│   └── user.entity.ts      # User 实体定义（GraphQL ObjectType）
├── dto/
│   └── create-user.input.ts # 创建用户输入类型（GraphQL InputType）
├── users.service.ts         # 用户业务逻辑服务
├── users.resolver.ts        # GraphQL Resolver（查询和变更）
└── users.module.ts          # 模块定义
```

## GraphQL 查询示例

### 1. 查询所有用户

```graphql
query {
  users {
    id
    name
    email
    avatar
    createdAt
    updatedAt
  }
}
```

### 2. 根据 ID 查询用户

```graphql
query {
  user(id: "1") {
    id
    name
    email
    avatar
  }
}
```

### 3. 创建用户

```graphql
mutation {
  createUser(createUserInput: {
    name: "Charlie"
    email: "charlie@example.com"
    avatar: "https://i.pravatar.cc/150?img=3"
  }) {
    id
    name
    email
    createdAt
  }
}
```

### 4. 删除用户

```graphql
mutation {
  removeUser(id: "1") {
    id
    name
  }
}
```

## 使用方式

1. 启动服务器：
   ```bash
   pnpm start:dev
   ```

2. 访问 GraphQL Playground：
   - URL: http://localhost:3000/graphql
   - 在浏览器中打开，可以交互式地测试所有查询和变更

3. 测试查询：
   - 在左侧输入 GraphQL 查询
   - 点击执行按钮
   - 查看右侧结果

## 扩展建议

- 添加数据库集成（TypeORM、Prisma 等）
- 添加用户认证和授权
- 添加分页支持
- 添加输入验证
- 添加错误处理
- 添加单元测试和 E2E 测试

