import { execSync } from "child_process";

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
