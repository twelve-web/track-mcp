import { z } from "zod";
import { execSync } from "child_process";
import {
  PopupParamsSchema,
  PopupParams,
  TrackingEvent,
  EventType,
} from "../types/tracking.js";

// 辅助函数：构建fileName
function buildFileName(params: PopupParams): string {
  const { environment, business, scene, description } = params;

  // 验证description必须是英文
  if (/[\u4e00-\u9fff]/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains Chinese characters. Description MUST be English only! Examples: "sport-checkin-page", "user-info", "payment-confirm"`
    );
  }

  // 验证description不能包含下划线
  if (/_/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains underscore characters. Description MUST NOT contain underscores! Examples: "sport-checkin-page", "user-info", "payment-confirm"`
    );
  }

  // 验证description不能包含空格，多个单词用连字符分割
  if (/\s/.test(description)) {
    throw new Error(
      `❌ INVALID DESCRIPTION: "${description}" contains spaces. Use hyphens to separate multiple words! Examples: "sport-checkin-page", "user-info", "payment-confirm"`
    );
  }

  return `${environment}_${business}_${scene}_${description}`;
}

// 辅助函数：生成fileValue
function buildFileValue(params: PopupParams): string {
  // Popup事件直接使用window.sa.fv()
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

// 获取场景说明
function getSceneDescription(scene: string): string {
  const sceneDescriptions = {
    splash: "immediately show after page mounted",
    collection:
      "only use when collecting user information (forms, verification, etc.)",
    remind: "needs user to double-confirm or supplement information",
    confirmationmodal:
      "interrupt user operation path and guide decision-making",
  };
  return sceneDescriptions[scene as keyof typeof sceneDescriptions] || scene;
}

// 生成埋点代码
function generateTrackingCode(params: PopupParams): string {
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

  let code = `// Popup display event tracking\n`;

  if (fileValue === "window.sa.fv()") {
    code += `window.sa.track("Popup", {\n`;
    if (jiraKey) {
      code += `  jiraKey: "${jiraKey}",\n`;
    }
    code += `  fileName: "${fileName}",\n`;
    code += `  chineseDesc: "${params.chineseDesc}",\n`;
    code += `  fileValue: window.sa.fv()\n});`;
  } else {
    code += `window.sa.track("Popup", ${JSON.stringify(
      trackingObject,
      null,
      2
    )});`;
  }

  return code;
}

// 主要处理函数
export async function handlePopupTool(args: unknown): Promise<any> {
  try {
    // 验证参数
    const validatedParams = PopupParamsSchema.parse(args);

    // 生成追踪代码
    const code = generateTrackingCode(validatedParams);

    // 构建事件对象
    const event: TrackingEvent = {
      eventType: EventType.POPUP,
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
          text: `✅ **Popup Event Tracking Generated**

🚨 **重要提示：代码已准备插入用户文件**
以下生成的埋点代码需要直接插入到您的源代码文件中，请将其添加到弹窗显示的相应位置。

🚫 **提醒：本工具只生成 Popup 事件，绝不生成 $pageview 或其他事件类型！**

**Event Type**: Popup
**Scene**: ${validatedParams.scene} (${getSceneDescription(
            validatedParams.scene
          )})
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
1. **弹窗显示时**: 将此代码插入到弹窗/模态框/对话框显示的时候
2. **触发时机**: 当覆盖层在屏幕上变为可见时执行
3. **场景匹配**: 确保scene参数与弹窗的用途和行为相匹配
4. **建议位置**: 在弹窗组件的mounted、show或visible状态变化时插入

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

🚫 **重要提醒：本工具只生成 Popup 事件，绝不生成 $pageview 或其他事件类型！**

The following parameter errors were found:
\`\`\`
${errorMessages}
\`\`\`

**Required Parameters:**
- **scene**: splash | collection | remind | confirmationmodal
- **description**: 根据功能传入的英文描述 (🚨 MUST be English only, NO Chinese characters or underscores allowed!)
- **chineseDesc**: 必须提供中文描述 (最多20字符) - 📝 请根据当前埋点的scene、description组合生成相应的中文描述

**Optional Parameters:**
- **pageRoute**: Page route (Uniapp format, pages/ prefix removed)
- **jiraKey**: JIRA key in format XXXX-1234
- **environment**: h5 (default)
- **business**: health (default)
- **context**: Code context for JIRA key extraction
- **extraInfo**: Additional information object

**Scene Descriptions:**
- **splash**: Immediately show after page mounted
- **collection**: Only use when collecting user information (e.g., user-info-form, address-collection, phone-verification, profile-setup) - ⚠️ 请检查当前功能是否真的是收集信息，如果不是请勿使用collection
- **remind**: Needs user to double-confirm or supplement information
- **confirmationmodal**: Interrupt user operation path and guide decision-making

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
