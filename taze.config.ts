import { defineConfig } from 'taze'

export default defineConfig({
  /**
   * 基础配置选项
   */

  /**
   * cwd: 工作目录
   * 指定要检查的目录路径，默认为当前目录
   */
  // cwd: process.cwd(),

  /**
   * recursive: 是否递归扫描
   * - true: 递归扫描所有包含 package.json 的子目录（适用于 monorepo）
   * - false: 只检查当前目录
   * @see https://github.com/antfu-collective/taze#monorepo
   */
  recursive: true,

  /**
   * ignorePaths: 忽略的路径模式
   * 在 monorepo 中扫描 package.json 时，忽略匹配这些模式的路径
   * 支持 glob 模式，可以用字符串或字符串数组
   */
  ignorePaths: ['**/node_modules/**', '**/dist/**', '**/coverage/**'],

  /**
   * include: 包含的包名过滤器
   * 只检查匹配的包名，支持字符串或正则表达式
   * 可以用逗号分隔多个模式，或者使用正则表达式（以 / 开头和结尾）
   * 示例: ["lodash", "webpack", "/^@nestjs/"]
   */
  // include: [],

  /**
   * exclude: 排除的包名过滤器
   * 排除不检查的包名，支持字符串或正则表达式
   * 可以用逗号分隔多个模式，或者使用正则表达式（以 / 开头和结尾）
   * 示例: ["webpack", "/^eslint-/"]
   */
  exclude: [],

  /**
   * loglevel: 日志级别
   * - "debug": 调试信息（最详细）
   * - "info": 一般信息
   * - "warn": 警告信息
   * - "error": 错误信息
   * - "silent": 静默模式（不输出日志）
   */
  // loglevel: "info",

  /**
   * failOnOutdated: 如果发现过时的依赖是否让进程失败
   * - true: 发现过时的依赖时，进程退出码不为 0（用于 CI/CD）
   * - false: 即使发现过时的依赖也不失败
   */
  // failOnOutdated: false,

  /**
   * silent: 静默模式
   * - true: 不输出任何日志（等同于 loglevel: "silent"）
   * - false: 正常输出日志
   */
  // silent: false,

  /**
   * force: 是否绕过缓存
   * - true: 强制从 registry 获取最新的包信息，不使用缓存
   * - false: 使用缓存（默认）
   */
  force: true,

  /**
   * peer: 是否包含 peerDependencies 在更新过程中
   * - true: 包含 peerDependencies 进行更新
   * - false: 不包含 peerDependencies（默认）
   */
  // peer: false,

  /**
   * addons: 自定义插件
   * 允许添加自定义处理逻辑，在包处理前后执行
   * 默认使用内置插件
   * @example
   * addons: [
   *   {
   *     postprocess: async (pkg, options) => {
   *       // 包处理后的自定义逻辑
   *     },
   *     beforeWrite: async (pkg, options) => {
   *       // 写入 package.json 前的自定义逻辑
   *     }
   *   }
   * ]
   */
  // addons: [],

  /**
   * 更新模式配置
   */

  /**
   * mode: 默认的更新模式
   * - "default": 只更新在 package.json 中允许的版本范围内（安全，默认行为）
   * - "major": 更新到最新主版本（可能包含破坏性更改）
   * - "minor": 更新到最新次要版本（同一主版本内）
   * - "patch": 更新到最新补丁版本（同一次要版本内）
   * - "latest": 更新到最新稳定版本
   * - "newest": 更新到最新版本（包括预发布版本）
   * - "next": 更新到最新预发布版本
   * @see https://github.com/antfu-collective/taze#usage
   */
  // mode: "default",

  /**
   * packageMode: 为特定包设置不同的更新模式
   * 可以覆盖默认的 mode，为不同的包设置不同的更新策略
   * 键可以是包名或正则表达式（以 / 开头和结尾）
   * 值可以是: "major" | "minor" | "patch" | "latest" | "newest" | "next" | "ignore"
   * 示例:
   * {
   *   "typescript": "major",      // TypeScript 允许主版本更新
   *   "webpack": "ignore",        // 忽略 webpack 不更新
   *   "/^@nestjs/": "minor"       // 所有 @nestjs 包只更新次要版本
   * }
   */
  packageMode: {
    '**': 'minor', // 默认所有包更新到最新 minor 版本
  },

  /**
   * 依赖字段配置
   */

  /**
   * depFields: 要检查的 package.json 字段
   * 控制检查哪些类型的依赖字段
   * 支持的类型:
   * - dependencies: 生产依赖
   * - devDependencies: 开发依赖
   * - peerDependencies: 对等依赖
   * - optionalDependencies: 可选依赖
   * - packageManager: 包管理器版本（如 "pnpm@8.0.0"）
   * - pnpm.overrides: pnpm 覆盖配置
   * - resolutions: Yarn resolutions
   * - overrides: npm overrides
   * - pnpm-workspace: pnpm workspace 配置（在 pnpm-workspace.yaml 中）
   * - bun-workspace: Bun workspace 配置
   * - yarn-workspace: Yarn workspace 配置（在 .yarnrc.yml 中）
   * 默认所有字段都会被检查
   * 示例: { overrides: false } 表示不检查 overrides 字段
   */
  // depFields: {
  //   dependencies: true,
  //   devDependencies: true,
  //   peerDependencies: false,      // 默认不更新 peerDependencies
  //   optionalDependencies: true,
  //   packageManager: true,
  //   "pnpm.overrides": true,
  //   resolutions: true,
  //   overrides: false,             // 不检查 overrides
  //   "pnpm-workspace": true,       // pnpm workspace
  //   "bun-workspace": true,        // Bun workspace
  //   "yarn-workspace": true,       // Yarn workspace
  // },

  /**
   * 输出和写入配置
   */

  /**
   * write: 是否将更新写入 package.json
   * - true: 自动更新 package.json 文件
   * - false: 只显示更新建议，不写入文件（默认）
   */
  // write: false,

  /**
   * all: 是否显示所有包（包括已是最新版本的）
   * - true: 显示所有包的信息
   * - false: 只显示需要更新的包（默认）
   */
  // all: false,

  /**
   * sort: 排序方式
   * 格式: "{key}-{order}"
   * key: "time" | "diff" | "name" - 排序键（时间、版本差异、名称）
   * order: "asc" | "desc" - 排序顺序（升序、降序）
   * 示例: "time-desc"（按时间降序）、"name-asc"（按名称升序）
   */
  // sort: "time-desc",

  /**
   * interactive: 是否启用交互式选择
   * - true: 交互式选择要更新的包
   * - false: 更新所有匹配的包（默认）
   */
  // interactive: false,

  /**
   * 安装和更新配置
   */

  /**
   * install: 是否在更新后自动安装依赖
   * - true: 更新 package.json 后自动运行 npm/yarn/pnpm install
   * - false: 只更新 package.json，不安装（默认）
   */
  // install: false,

  /**
   * update: 是否执行更新操作
   * - true: 执行更新
   * - false: 只检查不更新（默认）
   */
  // update: false,

  /**
   * global: 是否检查全局安装的包
   * - true: 检查全局安装的包
   * - false: 只检查项目依赖（默认）
   */
  // global: false,

  /**
   * includeLocked: 是否包含锁定版本（没有 ^ 或 ~ 的版本）
   * - true: 也检查固定版本的包（如 "1.2.3"）
   * - false: 跳过固定版本的包（默认）
   * 使用 --include-locked 或 -l 标志可以启用
   */
  // includeLocked: false,

  /**
   * concurrency: 并发请求数量
   * 控制同时处理多少个依赖包的检查请求
   * 默认值为 10，可以根据网络和系统性能调整
   * - 较高的值：处理速度更快，但可能占用更多资源
   * - 较低的值：更稳定，资源占用更少
   */
  // concurrency: 10,

  /**
   * group: 是否按依赖源分组显示
   * - true: 按 dependencies, devDependencies 等分组显示（默认）
   * - false: 不分组，所有依赖一起显示
   */
  // group: true,

  /**
   * timediff: 是否显示当前版本和目标版本之间的时间差
   * - true: 显示时间差（默认）
   * - false: 隐藏时间差
   * 时间差可以帮助了解包的更新频率和稳定性
   */
  // timediff: true,

  /**
   * nodecompat: 是否显示包与当前 Node.js 版本的兼容性
   * - true: 显示兼容性信息（默认）
   * - false: 不显示兼容性信息
   * 兼容性信息可以帮助避免升级到不兼容当前 Node.js 版本的包
   */
  // nodecompat: true,

  /**
   * maturityPeriod: 等待期（天数），在新发布的包升级前等待
   * 这个功能有助于避免升级到最近发布的潜在恶意包
   * - 0: 不等待，立即升级（默认）
   * - 大于 0 的数字: 等待指定天数后再升级
   * 例如: maturityPeriod: 7 表示等待 7 天后才升级新发布的包
   */
  // maturityPeriod: 0,

  /**
   * ignoreOtherWorkspaces: 是否忽略其他独立的 workspace
   * 在 monorepo 中，忽略那些有独立 .git 或 pnpm-workspace.yaml 的 workspace
   * - true: 忽略其他独立的 workspace
   * - false: 检查所有 workspace（默认）
   */
  // ignoreOtherWorkspaces: false,
})
