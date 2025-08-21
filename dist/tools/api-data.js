import { z } from "zod";
import { execSync } from "child_process";
import { ApiDataParamsSchema, EventType, } from "../types/tracking.js";
// 辅助函数：构建fileName
function buildFileName(params) {
    const { environment, business, state, action, description } = params;
    return `${environment}_${business}_${state}_${action}_${description}`;
}
// 辅助函数：生成fileValue
function buildFileValue(params) {
    if (params.apiPath) {
        // 如果提供了API路径，转换为下划线格式
        return params.apiPath
            .replace(/([A-Z])/g, "_$1") // 驼峰转下划线
            .replace(/[\/\-\.]/g, "_") // 替换特殊字符
            .replace(/^_+|_+$/g, "") // 移除首尾下划线
            .toLowerCase();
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
    let code = `// API ${params.state} event tracking\n`;
    if (fileValue === "window.sa.fv()") {
        code += `window.sa.track("api_data", {\n`;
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
        code += `window.sa.track("api_data", ${JSON.stringify(trackingObject, null, 2)});`;
    }
    return code;
}
// 主要处理函数
export async function handleApiDataTool(args) {
    try {
        // 验证参数
        const validatedParams = ApiDataParamsSchema.parse(args);
        // 生成追踪代码
        const code = generateTrackingCode(validatedParams);
        // 构建事件对象
        const event = {
            eventType: EventType.API_DATA,
            fileName: buildFileName(validatedParams),
            fileValue: buildFileValue(validatedParams),
            jiraKey: validatedParams.jiraKey || extractJiraKey(validatedParams.context),
            extraInfo: validatedParams.extraInfo,
        };
        return {
            content: [
                {
                    type: "text",
                    text: `✅ **API Data Event Tracking Generated**

**Event Type**: api_data
**State**: ${validatedParams.state}
**Action**: ${validatedParams.action}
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
1. Add this code ${validatedParams.state === "pre" ? "before" : "after"} your API call
2. Ensure the timing matches the state parameter (${validatedParams.state})
3. The event will be automatically reported when executed`,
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
- **state**: pre | success | failed
- **action**: order | login | imageupload | get | add | update | delete  
- **description**: Custom description based on API function (e.g., phone, gominepage, userinfo)

**Optional Parameters:**
- **apiPath**: API path or method name
- **jiraKey**: JIRA key in format XXXX-1234
- **environment**: h5 (default)
- **business**: health (default)
- **context**: Code context for JIRA key extraction
- **extraInfo**: Additional information object`,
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
//# sourceMappingURL=api-data.js.map