import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  /**
   * plugins: Vite 插件配置
   *
   * Vitest 基于 Vite，因此可以使用所有 Vite 插件
   * 常用插件示例：
   * - @vitejs/plugin-react: React 支持
   * - vite-plugin-vue: Vue 支持
   * - @vitejs/plugin-vue-jsx: Vue JSX 支持
   * - vite-plugin-dts: TypeScript 声明文件生成
   * - vite-plugin-eslint: ESLint 集成
   * - unplugin-auto-import: 自动导入
   * - unplugin-vue-components: Vue 组件自动导入
   *
   * 使用示例：
   * ```typescript
   * import react from '@vitejs/plugin-react'
   *
   * plugins: [
   *   react(), // React 插件
   * ],
   * ```
   *
   * 文档链接：
   * - Vite 插件文档: https://vite.dev/plugins/
   * - Vite 插件社区: https://github.com/vitejs/awesome-vite#plugins
   * - Vitest 配置: https://vitest.dev/config/
   *
   * 注意：
   * - 如果同时使用 Vite 和 Vitest，建议共享同一个配置文件
   * - 插件会影响测试环境的代码转换，确保插件与测试环境兼容
   */
  plugins: [tsconfigPaths()],
  // Options for Vitest
  test: {
    name: 'mira.ai',
    /**
     * 运行环境
     * @see https://vitest.dev/config/environment.html
     */
    environment: 'node',
    include: ['**/*.spec.ts', '**/*.test.ts', '**/*.spec.js', '**/*.test.js'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/coverage/**'],
    // 基准测试配置
    benchmark: {},
    // 测试项目配置
    projects: [
      // you can use a list of glob patterns to define your projects
      // Vitest expects a list of config files
      // or directories where there is a config file
      'packages/*',
      'tests/*/vitest.config.{e2e,unit}.ts',
      // you can even run the same tests,
      // but with different configs in the same "vitest" process
      {
        test: {
          name: 'unit',
          /**
           * 是否在隔离环境中运行测试，默认值为 true
           * 如果代码不依赖于副作用，禁用此选项可能会提高性能 。
           * @see https://vitest.dev/config/isolate.html
           */
          isolate: false,
          /**
           * 测试池配置，默认值为 'forks'
           * @see https://vitest.dev/config/pool.html
           */
          pool: 'forks',
          root: '.',
          include: ['app/*/src/**/*.spec.ts', 'app/*/src/**/*.test.ts'],
          setupFiles: ['./setup.unit.ts'],
        },
      },
      {
        test: {
          name: 'e2e',
          root: '.',
          include: ['app/*/test/**/*.e2e-spec.ts'],
          environment: 'node',
          setupFiles: ['./setup.e2e.ts'],
        },
      },
    ],
    coverage: {
      include: ['app/*/src/**/*.ts'],
      /**
       * enabled: 是否启用覆盖率收集
       * - true: 每次运行测试都收集覆盖率（可能影响性能）
       * - false: 禁用覆盖率收集，但可通过 --coverage 标志临时启用
       * @see https://vitest.dev/config/coverage.html#coverage-enabled
       */
      enabled: true,
      /**
       * clean: 是否在运行覆盖率测试前清理报告目录
       * - true: 运行前删除 reportsDirectory 中的所有文件（推荐，确保报告最新）
       * - false: 保留旧的报告文件
       * @see https://vitest.dev/config/coverage.html#coverage-clean
       */
      clean: true,
      /**
       * reporter: 覆盖率报告的输出格式
       * 可以指定一个或多个报告格式，每种格式有不同的用途
       *
       * 可用的 reporter 类型：
       * - "text": 在终端输出文本格式的报告（适合快速查看）
       * - "text-summary": 只输出总结性的文本（更简洁）
       * - "json": 生成 JSON 格式的报告（适合程序化处理、CI/CD）
       * - "html": 生成 HTML 格式的交互式报告（最详细，适合在浏览器中查看）
       * - "lcov": 生成 LCOV 格式（适合与代码质量工具集成，如 Codecov, Coveralls）
       * - "cobertura": 生成 Cobertura XML 格式（适合 Jenkins 等 CI 工具）
       *
       * 当前配置会生成三种格式：
       * 1. text - 终端显示（运行测试时直接看到）
       * 2. json - 保存在 coverage/coverage-final.json（用于程序处理）
       * 3. html - 保存在 coverage/index.html（在浏览器中打开查看详细报告）
       *
       * @see https://vitest.dev/config/coverage.html#coverage-reporter
       */
      reporter: ['text', 'json', 'html'],
      /**
       * reportsDirectory: 覆盖率报告文件保存的目录
       *
       * 指定所有覆盖率报告文件（除了终端输出的 text 格式）的保存位置
       * 路径相对于项目根目录
       *
       * 当前配置 "coverage" 意味着：
       * - HTML 报告会保存在: coverage/index.html
       * - JSON 报告会保存在: coverage/coverage-final.json
       * - LCOV 报告会保存在: coverage/lcov.info（如果使用 lcov reporter）
       *
       * 目录结构示例：
       * coverage/
       * ├── index.html              # HTML 报告（浏览器打开）
       * ├── coverage-final.json     # JSON 报告
       * ├── lcov.info              # LCOV 报告（如果配置了）
       * └── ...                     # 其他文件（如 sourcemaps）
       *
       * 常用配置示例：
       * - "coverage" - 默认值，保存在项目根目录的 coverage 文件夹
       * - "./coverage" - 同上，显式指定相对路径
       * - "reports/coverage" - 保存在 reports 子目录下
       * - "dist/coverage" - 保存在 dist 目录下（不推荐，会被构建清理）
       *
       * 注意：
       * - "text" 和 "text-summary" 格式不会保存到文件，只在终端显示
       * - 建议将此目录添加到 .gitignore（通常是自动添加的）
       * - 如果设置了 clean: true，运行测试前会清理此目录
       *
       * @see https://vitest.dev/config/coverage.html#coverage-reportsdirectory
       */
      reportsDirectory: 'coverage',
      /**
       * thresholds: 覆盖率阈值配置，低于阈值时测试失败
       * 阈值类型：lines（行覆盖率）、functions（函数覆盖率）、branches（分支覆盖率）、statements（语句覆盖率）
       * 可设置全局阈值或按文件/目录设置不同阈值
       * @see https://vitest.dev/config/coverage.html#coverage-thresholds
       */
      thresholds: {
        // 全局阈值：所有文件都需要达到 80% 覆盖率
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,

        // 可选：按文件/目录设置不同的阈值（更灵活的配置）
        // "./app/mira.api/src/**": {
        //   lines: 90,        // 核心业务代码要求更高
        //   branches: 85,
        //   functions: 90,
        //   statements: 90,
        // },
        './**/utils/**': {
          lines: 95, // 工具函数要求最高覆盖率
          branches: 90,
          functions: 95,
          statements: 95,
        },
        // 低阈值配置示例：对于某些目录可以设置较低的阈值
        // './app/**/legacy/**': {
        //   lines: 50,     // 遗留代码较低要求
        //   branches: 45,
        //   functions: 50,
        //   statements: 50,
        // },
      },
    },
  },
})
