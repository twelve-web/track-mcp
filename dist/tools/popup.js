import { z } from "zod";
import { execSync } from "child_process";
import { PopupParamsSchema, EventType, } from "../types/tracking.js";
// 辅助函数：构建fileName
function buildFileName(params) {
    const { environment, business, scene, description } = params;
    return `${environment}_${business}_${scene}_${description}`;
}
// 辅助函数：生成fileValue
function buildFileValue(params) {
    if (params.pageRoute) {
        // 转换页面路由为下划线格式
        return params.pageRoute.replace(/\//g, "_");
    }
    // 使用window.sa.fv()获取当前路由
    return "window.sa.fv()";
}
// 获取当前git分支名
function getCurrentGitBranch() {
    try {
        const branch = execSync("git rev-parse --abbrev-ref HEAD", {
            encoding: "utf8",
            cwd: process.cwd(),
            timeout: 5000,
        }).trim();
        return branch;
    }
    catch (error) {
        console.warn("Failed to get git branch:", error);
        return undefined;
    }
}
// 辅助函数：提取JIRA Key
function extractJiraKey(context) {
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
function getSceneDescription(scene) {
    const sceneDescriptions = {
        splash: "immediately show after page mounted",
        collection: "collect user information",
        remind: "needs user to double-confirm or supplement information",
        confirmationmodal: "interrupt user operation path and guide decision-making",
    };
    return sceneDescriptions[scene] || scene;
}
// 生成埋点代码
function generateTrackingCode(params) {
    const fileName = buildFileName(params);
    const fileValue = buildFileValue(params);
    const jiraKey = params.jiraKey || extractJiraKey(params.context);
    const trackingObject = {
        fileName,
    };
    if (jiraKey) {
        trackingObject.jiraKey = jiraKey;
    }
    if (fileValue !== "window.sa.fv()") {
        trackingObject.fileValue = fileValue;
    }
    if (params.extraInfo) {
        trackingObject.extraInfo = params.extraInfo;
    }
    let code = `// Popup display event tracking\n`;
    if (fileValue === "window.sa.fv()") {
        code += `window.sa.track("Popup", {\n`;
        if (jiraKey) {
            code += `  jiraKey: "${jiraKey}",\n`;
        }
        code += `  fileName: "${fileName}",\n`;
        code += `  fileValue: window.sa.fv()`;
        if (params.extraInfo) {
            code += `,\n  extraInfo: ${JSON.stringify(params.extraInfo, null, 2).replace(/\n/g, "\n  ")}`;
        }
        code += `\n});`;
    }
    else {
        code += `window.sa.track("Popup", ${JSON.stringify(trackingObject, null, 2)});`;
    }
    return code;
}
// 主要处理函数
export async function handlePopupTool(args) {
    try {
        // 验证参数
        const validatedParams = PopupParamsSchema.parse(args);
        // 生成追踪代码
        const code = generateTrackingCode(validatedParams);
        // 构建事件对象
        const event = {
            eventType: EventType.POPUP,
            fileName: buildFileName(validatedParams),
            fileValue: buildFileValue(validatedParams),
            jiraKey: validatedParams.jiraKey || extractJiraKey(validatedParams.context),
            extraInfo: validatedParams.extraInfo,
        };
        return {
            content: [
                {
                    type: "text",
                    text: `✅ **Popup Event Tracking Generated**

**Event Type**: Popup
**Scene**: ${validatedParams.scene} (${getSceneDescription(validatedParams.scene)})
**Description**: ${validatedParams.description}

**Generated Code:**
\`\`\`javascript
${code}
\`\`\`

**Event Details:**
- **FileName**: ${event.fileName}
- **FileValue**: ${event.fileValue}
${event.jiraKey ? `- **JIRA Key**: ${event.jiraKey}` : ""}
${event.extraInfo ? `- **Extra Info**: ${JSON.stringify(event.extraInfo)}` : ""}

**Usage Instructions:**
1. Add this code when the popup/modal/dialog is displayed
2. Execute when the overlay becomes visible on screen
3. Ensure the scene parameter matches the popup's purpose and behavior`,
                },
            ],
        };
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            const errorMessages = error.errors
                .map((err) => `${err.path.join(".")}: ${err.message}`)
                .join("\n");
            return {
                content: [
                    {
                        type: "text",
                        text: `❌ **Parameter Validation Error**

The following parameter errors were found:
\`\`\`
${errorMessages}
\`\`\`

**Required Parameters:**
- **scene**: splash | collection | remind | confirmationmodal
- **description**: Custom description based on popup purpose (context-dependent, no fixed specification)

**Optional Parameters:**
- **pageRoute**: Page route (Uniapp format, pages/ prefix removed)
- **jiraKey**: JIRA key in format XXXX-1234
- **environment**: h5 (default)
- **business**: health (default)
- **context**: Code context for JIRA key extraction
- **extraInfo**: Additional information object

**Scene Descriptions:**
- **splash**: Immediately show after page mounted
- **collection**: Collect user information (address, name, phone, etc.)
- **remind**: Needs user to double-confirm or supplement information
- **confirmationmodal**: Interrupt user operation path and guide decision-making`,
                    },
                ],
                isError: true,
            };
        }
        return {
            content: [
                {
                    type: "text",
                    text: `❌ **Error**: ${error instanceof Error ? error.message : "Unknown error occurred"}`,
                },
            ],
            isError: true,
        };
    }
}
//# sourceMappingURL=popup.js.map