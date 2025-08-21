import { z } from "zod";
import { execSync } from "child_process";
import { FocusRelatedParamsSchema, EventType, } from "../types/tracking.js";
// 辅助函数：构建fileName
function buildFileName(params) {
    const { environment, business, subject, focus, description } = params;
    return `${environment}_${business}_${subject}_${focus}_${description}`;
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
// 获取描述类型说明
function getDescriptionTypeInfo(description) {
    if (description.startsWith("input")) {
        return {
            baseType: "input",
            context: description.slice(5),
            explanation: "input element focus event",
        };
    }
    else if (description.startsWith("select")) {
        return {
            baseType: "select",
            context: description.slice(6),
            explanation: "select operation - user pick or select from options",
        };
    }
    else if (description.startsWith("search")) {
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
    const { baseType, context } = getDescriptionTypeInfo(params.description);
    let code = `// ${params.subject === "page" ? "Page" : "Popup"} ${baseType} ${params.focus} event tracking\n`;
    if (fileValue === "window.sa.fv()") {
        code += `window.sa.track("focus_related", {\n`;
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
        code += `window.sa.track("focus_related", ${JSON.stringify(trackingObject, null, 2)});`;
    }
    return code;
}
// 主要处理函数
export async function handleFocusRelatedTool(args) {
    try {
        // 验证参数
        const validatedParams = FocusRelatedParamsSchema.parse(args);
        // 生成追踪代码
        const code = generateTrackingCode(validatedParams);
        // 构建事件对象
        const event = {
            eventType: EventType.FOCUS_RELATED,
            fileName: buildFileName(validatedParams),
            fileValue: buildFileValue(validatedParams),
            jiraKey: validatedParams.jiraKey || extractJiraKey(validatedParams.context),
            extraInfo: validatedParams.extraInfo,
        };
        const { baseType, context, explanation } = getDescriptionTypeInfo(validatedParams.description);
        return {
            content: [
                {
                    type: "text",
                    text: `✅ **Focus Related Event Tracking Generated**

**Event Type**: focus_related
**Subject**: ${validatedParams.subject} (${validatedParams.subject === "page" ? "not on overlay" : "on overlay"})
**Focus**: ${validatedParams.focus} (element ${validatedParams.focus === "focus" ? "gets" : "loses"} focus)
**Description**: ${validatedParams.description}
  - **Base Type**: ${baseType} (${explanation})
  - **Context**: ${context || "none"}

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
1. Add this code in the ${validatedParams.focus}() event handler
2. Execute when the element ${validatedParams.focus === "focus" ? "gains" : "loses"} focus
3. Ensure the description follows the pattern: ${baseType} + context (e.g., inputname, selectcity, searchproduct)`,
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
- **subject**: page | pop
- **focus**: focus | blur
- **description**: Must follow pattern: (input|select|search) + context
  - Examples: inputname, inputphone, selectsex, selectcity, searchuser, searchproduct

**Optional Parameters:**
- **pageRoute**: Page route (Uniapp format, pages/ prefix removed)
- **jiraKey**: JIRA key in format XXXX-1234
- **environment**: h5 (default)
- **business**: health (default)
- **context**: Code context for JIRA key extraction
- **extraInfo**: Additional information object

**Description Pattern Details:**
- **input** + context: Input element focus event (e.g., inputname, inputphone)
- **select** + context: Select operation (e.g., selectsex, selectcity)  
- **search** + context: Search operation (e.g., searchuser, searchproduct)
- Context should be lowercase and concatenated without delimiters`,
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
//# sourceMappingURL=focus-related.js.map