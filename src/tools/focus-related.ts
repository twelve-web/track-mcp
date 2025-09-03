import { z } from "zod";
import { execSync } from "child_process";
import {
  FocusRelatedParamsSchema,
  FocusRelatedParams,
  TrackingEvent,
  EventType,
} from "../types/tracking.js";

// 辅助函数：构建fileName
function buildFileName(params: FocusRelatedParams): string {
  const { environment, business, subject, focus, description } = params;

  // 验证description必须是英文
  if (/[\u4e00-\u9fff]/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains Chinese characters. Description MUST be English only! Examples: "input-name", "input-phone", "select-city"`
    );
  }

  // 验证description不能包含下划线
  if (/_/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains underscore characters. Description MUST NOT contain underscores! Examples: "input-name", "input-phone", "select-city"`
    );
  }

  // 验证description不能包含空格，多个单词用连字符分割
  if (/\s/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains spaces. Use hyphens to separate multiple words! Examples: "input-name", "input-phone", "select-city"`
    );
  }

  return `${environment}_${business}_${subject}_${focus}_${description}`;
}

// 辅助函数：生成fileValue
function buildFileValue(params: FocusRelatedParams): string {
  // 根据subject决定fileValue
  if (params.subject === "pop") {
    // 如果是弹窗，使用用户提供的popupFileName（已通过验证保证存在）
    return params.popupFileName!;
  } else {
    // 如果是页面，直接使用window.sa.fv()
    return "window.sa.fv()";
  }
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

// 获取描述类型说明
function getDescriptionTypeInfo(description: string): {
  baseType: string;
  context: string;
  explanation: string;
} {
  if (description.startsWith("input")) {
    return {
      baseType: "input",
      context: description.slice(5),
      explanation: "input element focus event",
    };
  } else if (description.startsWith("select")) {
    return {
      baseType: "select",
      context: description.slice(6),
      explanation: "select operation - user pick or select from options",
    };
  } else if (description.startsWith("search")) {
    return {
      baseType: "search",
      context: description.slice(6),
      explanation: "search operation - exact search behavior",
    };
  }

  return {
    baseType: "unknown",
    context: "",
    explanation: "unknown focus event type",
  };
}

// 生成埋点代码
function generateTrackingCode(params: FocusRelatedParams): string {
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

  const { baseType, context } = getDescriptionTypeInfo(params.description);
  let code = `// ${params.subject === "page" ? "Page" : "Popup"} ${baseType} ${
    params.focus
  } event tracking\n`;

  if (fileValue === "window.sa.fv()") {
    code += `window.sa.track("focus_related", {\n`;
    if (jiraKey) {
      code += `  jiraKey: "${jiraKey}",\n`;
    }
    code += `  fileName: "${fileName}",\n`;
    code += `  chineseDesc: "${params.chineseDesc}",\n`;
    code += `  fileValue: window.sa.fv()\n});`;
  } else {
    code += `window.sa.track("focus_related", ${JSON.stringify(
      trackingObject,
      null,
      2
    )});`;
  }

  return code;
}

// 主要处理函数
export async function handleFocusRelatedTool(args: unknown): Promise<any> {
  try {
    // 验证参数
    const validatedParams = FocusRelatedParamsSchema.parse(args);

    // 生成追踪代码
    const code = generateTrackingCode(validatedParams);

    // 构建事件对象
    const event: TrackingEvent = {
      eventType: EventType.FOCUS_RELATED,

      fileName: buildFileName(validatedParams),
      fileValue: buildFileValue(validatedParams),
      jiraKey:
        validatedParams.jiraKey || extractJiraKey(validatedParams.context),
      chineseDesc: validatedParams.chineseDesc,
    };

    const { baseType, context, explanation } = getDescriptionTypeInfo(
      validatedParams.description
    );

    return {
      content: [
        {
          type: "text",
          text: `✅ **Focus Related Event Tracking Generated**

🚨 **重要提示：代码已准备插入用户文件**
以下生成的埋点代码需要直接插入到您的源代码文件中，请将其添加到相应的焦点事件处理函数中。

🚫 **提醒：本工具只生成 focus_related 事件，绝不生成 $pageview 或其他事件类型！**

**Event Type**: focus_related
**Subject**: ${validatedParams.subject} (${
            validatedParams.subject === "page" ? "页面元素" : "弹窗覆盖层"
          })
**Focus**: ${validatedParams.focus} (元素${
            validatedParams.focus === "focus" ? "获得" : "失去"
          }焦点)
**Description**: ${validatedParams.description}
  - **Base Type**: ${baseType} (${explanation})
  - **Context**: ${context || "none"}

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
1. **焦点事件处理函数**: 将此代码插入到${validatedParams.focus}()事件处理函数中
2. **触发时机**: 当元素${
            validatedParams.focus === "focus" ? "获得" : "失去"
          }焦点时执行
3. **描述模式**: 确保description遵循模式: ${baseType} + context (例如: inputname, selectcity, searchproduct)
4. **建议位置**: 在input、select或其他可聚焦元素的${
            validatedParams.focus
          }事件回调中
5. **fileValue规则**: ${
            validatedParams.subject === "pop"
              ? `使用提供的popupFileName: ${validatedParams.popupFileName}`
              : "page类型使用window.sa.fv()"
          }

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

🚫 **重要提醒：本工具只生成 focus_related 事件，绝不生成 $pageview 或其他事件类型！**

The following parameter errors were found:
\`\`\`
${errorMessages}
\`\`\`

**Required Parameters:**
- **subject**: page | pop
- **focus**: focus | blur
- **description**: 根据功能传入的英文描述 (🚨 MUST be English only, NO Chinese characters or underscores allowed!)
- **chineseDesc**: 必须提供中文描述 (最多20字符) - 📝 请根据当前埋点的subject、focus、description组合生成相应的中文描述

**Optional Parameters:**
- **pageRoute**: Page route (Uniapp format, pages/ prefix removed)
- **popupFileName**: REQUIRED when subject is 'pop' - provide the corresponding Popup event fileName (e.g., h5_health_collection_inputphone)
- **jiraKey**: JIRA key in format XXXX-1234
- **environment**: h5 (default)
- **business**: health (default)
- **context**: Code context for JIRA key extraction
- **extraInfo**: Additional information object

**Description Pattern Details:**
- **input** + context: Input element focus event (🚨 MUST be English only, e.g., inputname, inputphone)
- **select** + context: Select operation (🚨 MUST be English only, e.g., selectsex, selectcity)  
- **search** + context: Search operation (🚨 MUST be English only, e.g., searchuser, searchproduct)
- Context should be lowercase and concatenated without delimiters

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
