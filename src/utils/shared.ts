import { execSync } from "child_process";
import { readFileSync, readdirSync, statSync } from "fs";
import { join, extname } from "path";

/**
 * 描述验证工具函数
 */
export class DescriptionValidator {
  /**
   * 验证description必须是英文
   */
  static validateEnglishOnly(description: string): void {
    if (/[\u4e00-\u9fff]/.test(description)) {
      throw new Error(
        `❌ INVALID DESCRIPTION: "${description}" contains Chinese characters. Description MUST be English only! Examples: "submit-order", "confirm-payment", "close-modal"`
      );
    }
  }

  /**
   * 验证description不能包含下划线
   */
  static validateNoUnderscores(description: string): void {
    if (/_/.test(description)) {
      throw new Error(
        `❌ INVALID DESCRIPTION: "${description}" contains underscore characters. Description MUST NOT contain underscores! Examples: "submit-order", "confirm-payment", "close-modal"`
      );
    }
  }

  /**
   * 验证description不能包含空格
   */
  static validateNoSpaces(description: string): void {
    if (/\s/.test(description)) {
      throw new Error(
        `❌ INVALID DESCRIPTION: "${description}" contains spaces. Use hyphens to separate multiple words! Examples: "submit-order", "confirm-payment", "close-modal"`
      );
    }
  }

  /**
   * 完整验证description
   */
  static validate(description: string): void {
    this.validateEnglishOnly(description);
    this.validateNoUnderscores(description);
    this.validateNoSpaces(description);
  }
}

/**
 * Git操作工具函数
 */
export class GitUtils {
  /**
   * 获取当前git分支名
   */
  static getCurrentBranch(): string | undefined {
    try {
      const branch = execSync("git rev-parse --abbrev-ref HEAD", {
        encoding: "utf8",
        cwd: process.cwd(),
        timeout: 5000,
      }).trim();
      return branch;
    } catch (error) {
      console.warn("Failed to get git branch:", error);
      return undefined;
    }
  }
}

/**
 * JIRA Key提取工具函数
 */
export class JiraUtils {
  /**
   * 从字符串中提取JIRA Key
   */
  static extractKey(text: string): string | undefined {
    const jiraKeyMatch = text.match(/([A-Z]{4}-\d{4})/);
    return jiraKeyMatch ? jiraKeyMatch[1] : undefined;
  }

  /**
   * 从context或git分支提取JIRA Key
   */
  static extractFromContextOrBranch(context?: string): string | undefined {
    // 首先尝试从 context 中提取
    if (context) {
      const jiraKey = this.extractKey(context);
      if (jiraKey) {
        return jiraKey;
      }
    }

    // 如果 context 中没有，尝试从当前 git 分支名中提取
    const gitBranch = GitUtils.getCurrentBranch();
    if (gitBranch) {
      return this.extractKey(gitBranch);
    }

    return undefined;
  }
}

/**
 * 文件扫描和init函数prefix提取工具
 */
export class InitPrefixExtractor {
  /**
   * 从文件内容中提取init函数的prefix值
   */
  static extractPrefixFromContent(content: string): string | undefined {
    // 匹配 init({ ... prefix: 'value' ... }) 模式
    const initRegex =
      /init\s*\(\s*\{[^}]*prefix\s*:\s*['"`]([^'"`]+)['"`][^}]*\}\s*\)/;
    const match = content.match(initRegex);

    if (match && match[1]) {
      return match[1];
    }

    // 也尝试匹配多行的情况
    const multilineRegex =
      /init\s*\(\s*\{[\s\S]*?prefix\s*:\s*['"`]([^'"`]+)['"`][\s\S]*?\}\s*\)/;
    const multilineMatch = content.match(multilineRegex);

    return multilineMatch && multilineMatch[1] ? multilineMatch[1] : undefined;
  }

  /**
   * 扫描指定文件提取prefix
   */
  static scanFile(filePath: string): string | undefined {
    try {
      const content = readFileSync(filePath, "utf-8");
      return this.extractPrefixFromContent(content);
    } catch (error) {
      console.warn(`Failed to scan file ${filePath}:`, error);
      return undefined;
    }
  }

  /**
   * 递归扫描目录中的JS/TS文件查找init函数
   */
  static scanDirectory(
    dirPath: string,
    maxDepth: number = 3
  ): string | undefined {
    if (maxDepth <= 0) return undefined;

    try {
      const items = readdirSync(dirPath);

      for (const item of items) {
        const fullPath = join(dirPath, item);
        const stat = statSync(fullPath);

        if (stat.isFile()) {
          const ext = extname(item).toLowerCase();
          if ([".js", ".ts", ".vue", ".jsx", ".tsx"].includes(ext)) {
            const prefix = this.scanFile(fullPath);
            if (prefix) {
              return prefix;
            }
          }
        } else if (
          stat.isDirectory() &&
          !item.startsWith(".") &&
          item !== "node_modules"
        ) {
          const prefix = this.scanDirectory(fullPath, maxDepth - 1);
          if (prefix) {
            return prefix;
          }
        }
      }
    } catch (error) {
      console.warn(`Failed to scan directory ${dirPath}:`, error);
    }

    return undefined;
  }

  /**
   * 自动扫描当前工作目录查找init函数的prefix
   */
  static autoExtractPrefix(): string | undefined {
    const cwd = process.cwd();

    // 首先尝试扫描src目录
    const srcPath = join(cwd, "src");
    try {
      const srcPrefix = this.scanDirectory(srcPath);
      if (srcPrefix) {
        return srcPrefix;
      }
    } catch (error) {
      // src目录不存在，继续其他搜索
    }

    // 然后扫描根目录（限制深度避免性能问题）
    return this.scanDirectory(cwd, 2);
  }
}

/**
 * 通用文件名构建器
 */
export class FileNameBuilder {
  /**
   * 构建基础文件名
   */
  static build(
    environment: string,
    business: string,
    ...parts: string[]
  ): string {
    return [environment, business, ...parts].join("_");
  }
}

/**
 * 通用文件值构建器
 */
export class FileValueBuilder {
  /**
   * 根据subject构建fileValue
   */
  static buildForSubject(subject: string, popupFileName?: string): string {
    if (subject === "pop") {
      if (!popupFileName) {
        throw new Error("popupFileName is required when subject is 'pop'");
      }
      return popupFileName;
    }
    return "window.sa.fv()";
  }

  /**
   * 构建API数据类型的fileValue
   */
  static buildForApiData(): string {
    return "window.sa.fv()";
  }

  /**
   * 构建Popup类型的fileValue
   */
  static buildForPopup(): string {
    return "window.sa.fv()";
  }
}
