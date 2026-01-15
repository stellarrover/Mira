import path from 'node:path'
import { Injectable } from '@nestjs/common'
import type { I18nOptionsFactory, I18nOptionsWithoutResolvers } from 'nestjs-i18n'
import { ApiConfigService } from './api.config.service.ts'

/**
 * I18n 配置服务
 *
 * 该类实现了 I18nOptionsFactory 接口，负责为 NestJS I18n 模块提供配置选项。
 * 通过实现该接口，可以在运行时动态生成 I18n 配置，而不是使用静态配置。
 *
 * 主要功能：
 * 1. 根据环境变量动态配置 I18n 选项
 * 2. 管理翻译文件的加载路径
 * 3. 控制开发环境下的文件监听
 * 4. 配置回退语言
 *
 * 使用 useExisting 的好处：
 * 1. 复用已存在的配置实例，避免创建私有副本
 * 2. 配置可以在多个地方共享，保持一致性
 * 3. 更符合 NestJS 的依赖注入最佳实践
 * 4. 便于测试和模拟
 *
 * 在 app.module.ts 中的使用示例：
 * ```typescript
 * I18nModule.forRootAsync({
 *   useExisting: I18nConfigService,
 * })
 * ```
 *
 * @see https://nestjs-i18n.com/
 */
@Injectable()
export class I18nConfigService implements I18nOptionsFactory {
  /**
   * 构造函数
   * 通过依赖注入获取 ApiConfigService 实例，用于读取配置值
   *
   * @param configService - API 配置服务，用于访问配置值
   */
  constructor(private readonly configService: ApiConfigService) {}

  /**
   * 创建 I18n 配置选项
   *
   * 这是 I18nOptionsFactory 接口要求实现的核心方法。
   * 该方法根据配置服务动态生成 I18n 的配置选项。
   *
   * 注意：resolvers 和 loader 配置需要在 I18nModule.forRootAsync 中单独配置，
   * 因为 I18nOptionsWithoutResolvers 类型不包含这两个字段。
   *
   * @returns {I18nOptionsWithoutResolvers} I18n 配置对象，包含所有 I18n 选项（不包括 resolvers 和 loader）
   */
  createI18nOptions(): I18nOptionsWithoutResolvers {
    return {
      /**
       * 回退语言配置（必需）
       *
       * 当请求的语言不存在时，使用此语言作为默认语言。
       * 从环境变量 FALLBACK_LANGUAGE 读取，默认为 'zh-CN'（使用 BCP 47 区域格式）。
       *
       * 类型：string
       * 示例：'zh-CN' | 'en-US' | 'ja-JP'
       */
      fallbackLanguage: this.configService.fallbackLanguage,

      /**
       * 语言回退映射（可选）
       *
       * 定义特定语言变体的回退映射。
       * 例如，如果用户请求 'zh' 但该语言不存在，可以回退到 'zh-CN'。
       * 也支持其他语言变体的回退，如 'zh-TW' 回退到 'zh-CN'。
       *
       * 类型：{ [key: string]: string }
       * 示例：{ 'zh': 'zh-CN', 'zh-TW': 'zh-CN', 'en': 'en-US' }
       */
      fallbacks: {
        // 简单语言代码回退到区域格式
        zh: 'zh-CN',
        en: 'en-US',
        // 其他中文变体回退到简体中文
        'zh-TW': 'zh-CN',
        'zh-HK': 'zh-CN',
        'zh-SG': 'zh-CN',
        // 其他英文变体回退到美式英文
        'en-GB': 'en-US',
        'en-AU': 'en-US',
        'en-CA': 'en-US',
      },

      /**
       * 加载器选项配置（必需）
       *
       * 配置翻译文件的加载方式。
       * 支持多种加载器：JSON、YAML、I18nJsonLoader 等。
       *
       * 类型：any（具体类型取决于使用的加载器）
       * 常用选项：
       * - path: 翻译文件的目录路径
       * - watch: 是否监听文件变化（开发环境启用，生产环境禁用）
       * - includeSubfolders: 是否包含子文件夹
       */
      loaderOptions: {
        /**
         * 翻译文件路径
         *
         * 根据环境动态设置路径：
         * - 开发环境：使用 src/i18n/（源文件路径）
         * - 生产环境：使用 dist/i18n/（编译后的路径）
         *
         * 注意：在生产环境构建时，需要确保 i18n 文件被复制到 dist/i18n/ 目录
         *
         * 类型：string
         */
        path: this.configService.isDevelopment
          ? path.join(process.cwd(), 'src/i18n/')
          : path.join(process.cwd(), 'dist/i18n/'),

        /**
         * 文件监听配置
         *
         * 在开发环境下启用文件监听，翻译文件变化时自动重新加载。
         * 生产环境下禁用，避免不必要的文件系统监听开销。
         *
         * 类型：boolean
         */
        watch: this.configService.isDevelopment,

        /**
         * 包含子文件夹（可选）
         *
         * 是否递归加载子文件夹中的翻译文件。
         * 如果为 true，会加载 path 目录下所有子文件夹中的翻译文件。
         * 启用后，支持按语言代码分文件夹的结构（如 zh-CN/common.json）。
         *
         * 类型：boolean
         * 默认值：false
         */
        includeSubfolders: true,
      },

      /**
       * 自定义格式化函数（可选）
       *
       * 定义自定义的格式化函数，用于处理翻译字符串中的变量替换。
       * 如果不提供，将使用默认的格式化函数。
       *
       * 类型：Formatter
       * Formatter = (template: string, ...args: (string | Record<string, string>)[]) => string
       *
       * 示例：
       * formatter: (template, ...args) => {
       *   return template.replace(/{(\w+)}/g, (match, key) => {
       *     return args[0][key] || match;
       *   });
       * }
       */
      // formatter: (template, ...args) => {
      //   // 自定义格式化逻辑
      //   return template;
      // },

      /**
       * 日志记录配置（可选）
       *
       * 是否启用 i18n 模块的日志记录。
       * 启用后会在控制台输出语言解析、翻译加载等信息，便于调试。
       *
       * 类型：boolean
       * 默认值：false
       */
      // logging: this.configService.isDevelopment,

      /**
       * 视图引擎配置（可选）
       *
       * 指定视图引擎类型，用于在模板中使用 i18n 翻译。
       * 支持：'hbs' | 'handlebars' | 'pug' | 'ejs'
       *
       * 类型：'hbs' | 'handlebars' | 'pug' | 'ejs'
       * 示例：'hbs'（Handlebars 模板引擎）
       */
      // viewEngine: 'hbs',

      /**
       * 禁用中间件配置（可选）
       *
       * 是否禁用 i18n 中间件。
       * 如果禁用，需要手动在路由中处理语言解析。
       *
       * 类型：boolean
       * 默认值：false
       */
      // disableMiddleware: false,

      /**
       * 跳过异步钩子配置（可选）
       *
       * 是否跳过异步钩子（Async Hook）。
       * 在某些场景下，可能需要禁用异步钩子以避免性能问题。
       *
       * 类型：boolean
       * 默认值：false
       */
      // skipAsyncHook: false,

      /**
       * 验证器选项配置（可选）
       *
       * 配置 DTO 验证时的国际化选项。
       * 用于自定义验证错误消息的国际化行为。
       *
       * 类型：I18nValidatorOptions（继承自 class-validator 的 ValidatorOptions）
       * 示例：
       * validatorOptions: {
       *   whitelist: true,
       *   forbidNonWhitelisted: true,
       * }
       */
      // validatorOptions: {
      //   whitelist: true,
      //   forbidNonWhitelisted: true,
      // },

      /**
       * 缺失键时抛出异常配置（可选）
       *
       * 当找不到翻译键时，是否抛出异常。
       * 如果为 true，找不到翻译键时会抛出异常；如果为 false，会返回键名本身。
       *
       * 类型：boolean
       * 默认值：false
       */
      // throwOnMissingKey: false,

      /**
       * 类型定义输出路径配置（可选）
       *
       * 指定生成的 TypeScript 类型定义文件的输出路径。
       * 启用后，会根据翻译文件自动生成类型定义，提供类型安全的翻译键。
       *
       * 类型：string
       * 示例：path.join(process.cwd(), 'src/i18n/i18n.generated.ts')
       */
      // typesOutputPath: path.join(process.cwd(), 'src/i18n/i18n.generated.ts'),
    }
  }
}
