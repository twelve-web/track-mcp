import { z } from "zod";
import { execSync } from "child_process";
import {
  ApiDataParamsSchema,
  ApiDataParams,
  TrackingEvent,
  EventType,
} from "../types/tracking.js";

// 辅助函数：构建fileName
function buildFileName(params: ApiDataParams): string {
  const { environment, business, state, action, description } = params;

  // 验证description必须是英文
  if (/[\u4e00-\u9fff]/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains Chinese characters. Description MUST be English only! Examples: "user-login", "get-user-info", "order-payment"`
    );
  }

  // 验证description不能包含下划线
  if (/_/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains underscore characters. Description MUST NOT contain underscores! Examples: "user-login", "get-user-info", "order-payment"`
    );
  }

  // 验证description不能包含空格，多个单词用连字符分割
  if (/\s/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains spaces. Use hyphens to separate multiple words! Examples: "user-login", "get-user-info", "order-payment"`
    );
  }

  return `${environment}_${business}_${state}_${action}_${description}`;
}

// 辅助函数：生成fileValue
function buildFileValue(params: ApiDataParams): string {
  // API数据事件直接使用window.sa.fv()
  return "window.sa.fv()";
}

// 获取当前git分支名
function getCurrentGitBranch(): string | undefined {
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

// 辅助函数：提取JIRA Key
function extractJiraKey(context?: string): string | undefined {
  // 首先尝试从 context 中提取
  if (context) {
    const jiraKeyMatch = context.match(/([A-Z]{4}-\d{4})/);
    if (jiraKeyMatch) {
      return jiraKeyMatch[1];
    }
  }

  // 如果 context 中没有，尝试从当前 git 分支名中提取
  const gitBranch = getCurrentGitBranch();
  if (gitBranch) {
    const jiraKeyMatch = gitBranch.match(/([A-Z]{4}-\d{4})/);
    if (jiraKeyMatch) {
      return jiraKeyMatch[1];
    }
  }

  return undefined;
}

// 生成埋点代码
function generateTrackingCode(params: ApiDataParams): string {
  const fileName = buildFileName(params);
  const fileValue = buildFileValue(params);
  const jiraKey = params.jiraKey || extractJiraKey(params.context);

  const trackingObject: any = {
    fileName,
    chineseDesc: params.chineseDesc,
  };

  if (jiraKey) {
    trackingObject.jiraKey = jiraKey;
  }

  if (fileValue !== "window.sa.fv()") {
    trackingObject.fileValue = fileValue;
  }

  let code = `// API ${params.state} event tracking\n`;

  if (fileValue === "window.sa.fv()") {
    code += `window.sa.track("api_data", {\n`;
    if (jiraKey) {
      code += `  jiraKey: "${jiraKey}",\n`;
    }
    code += `  fileName: "${fileName}",\n`;
    code += `  chineseDesc: "${params.chineseDesc}",\n`;
    code += `  fileValue: window.sa.fv()\n});`;
  } else {
    code += `window.sa.track("api_data", ${JSON.stringify(
      trackingObject,
      null,
      2
    )});`;
  }

  return code;
}

// 主要处理函数
export async function handleApiDataTool(args: unknown): Promise<any> {
  try {
    // 验证参数
    const validatedParams = ApiDataParamsSchema.parse(args);

    // 生成追踪代码
    const code = generateTrackingCode(validatedParams);

    // 构建事件对象
    const event: TrackingEvent = {
      eventType: EventType.API_DATA,
      fileName: buildFileName(validatedParams),
      fileValue: buildFileValue(validatedParams),
      jiraKey:
        validatedParams.jiraKey || extractJiraKey(validatedParams.context),
      chineseDesc: validatedParams.chineseDesc,
    };

    return {
      content: [
        {
          type: "text",
          text: `✅ **API Data Event Tracking Generated**

🚨 **重要提示：代码已准备插入用户文件**
以下生成的埋点代码需要直接插入到您的源代码文件中，请将其添加到相应的API调用位置。

🚫 **提醒：本工具只生成 api_data 事件，绝不生成 $pageview 或其他事件类型！**

**Event Type**: api_data
**State**: ${validatedParams.state}
**Action**: ${validatedParams.action}
**Description**: ${validatedParams.description}

**Generated Code (请直接插入到您的代码文件中):**
\`\`\`javascript
${code}
\`\`\`

**Event Details:**
- **FileName**: ${event.fileName}
- **FileValue**: ${event.fileValue}
- **Chinese Description**: ${event.chineseDesc}
${event.jiraKey ? `- **JIRA Key**: ${event.jiraKey}` : ""}

**插入位置说明:**
1. **${
            validatedParams.state === "pre" ? "API调用前" : "API调用后"
          }**: 将此代码${
            validatedParams.state === "pre"
              ? "插入到API调用之前"
              : "插入到API调用之后"
          }
2. **确保时机正确**: 代码执行时机必须与state参数(${validatedParams.state})一致
3. **自动上报**: 代码执行时会自动向服务器发送埋点数据

**⚠️ 注意**: 此代码不能仅在聊天中查看，必须复制并插入到您的实际代码文件中才能生效！

**🔍 组件事件提醒**: 注意组件emit事件，必须在父组件中添加事件跟踪，不能修改子组件代码。`,
        },
      ],
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors
        .map((err) => `${err.path.join(".")}: ${err.message}`)
        .join("\n");

      return {
        content: [
          {
            type: "text",
            text: `❌ **Parameter Validation Error**

🚫 **重要提醒：本工具只生成 api_data 事件，绝不生成 $pageview 或其他事件类型！**

The following parameter errors were found:
\`\`\`
${errorMessages}
\`\`\`

**Required Parameters:**
- **state**: pre | success | failed
- **action**: order | login | imageupload | get | add | update | delete  
- **description**: 根据功能传入的英文描述 (🚨 MUST be English only, NO Chinese characters or underscores allowed!)
- **chineseDesc**: 必须提供中文描述 (最多20字符) - 📝 请根据当前埋点的state、action、description组合生成相应的中文描述

**Optional Parameters:**
- **apiPath**: API path or method name
- **jiraKey**: JIRA key in format XXXX-1234
- **environment**: h5 (default)
- **business**: health (default)
- **context**: Code context for JIRA key extraction
- **extraInfo**: Additional information object

**🔍 组件事件提醒**: 注意组件emit事件，必须在父组件中添加事件跟踪，不能修改子组件代码。`,
          },
        ],
        isError: true,
      };
    }

    return {
      content: [
        {
          type: "text",
          text: `❌ **Error**: ${
            error instanceof Error ? error.message : "Unknown error occurred"
          }`,
        },
      ],
      isError: true,
    };
  }
}
