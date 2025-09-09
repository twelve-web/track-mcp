import { TrackingEvent } from "../types/tracking.js";

/**
 * 响应格式化器接口
 */
interface ResponseFormatterOptions {
  eventType: string;
  eventTypeDisplay: string;
  code: string;
  event: TrackingEvent;
  additionalInfo?: string;
  insertionInstructions?: string[];
  reminderText?: string;
}

/**
 * 响应格式化器
 */
export class ResponseFormatter {
  /**
   * 格式化成功响应
   */
  static formatSuccess(options: ResponseFormatterOptions): any {
    const {
      eventType,
      eventTypeDisplay,
      code,
      event,
      additionalInfo = "",
      insertionInstructions = [],
      reminderText = "",
    } = options;

    const defaultInstructions = [
      "1. **事件处理函数**: 将此代码插入到相应的事件处理函数中",
      "2. **触发时机**: 确保代码执行时机与事件类型匹配",
      "3. **自动上报**: 代码执行时会自动向服务器发送埋点数据",
    ];

    const instructions =
      insertionInstructions.length > 0
        ? insertionInstructions
        : defaultInstructions;

    return {
      content: [
        {
          type: "text",
          text: `✅ **${eventTypeDisplay} Event Tracking Generated**

🚨 **重要提示：代码已准备插入用户文件**
以下生成的埋点代码需要直接插入到源代码文件中，请将其添加到相应的位置。

🚫 **提醒：本工具只生成 ${eventType} 事件，绝不生成 $pageview 或其他事件类型！**

⚠️ **代码生成原则：只生成埋点相关代码，不修改任何业务逻辑和其他功能代码！**

**Event Type**: ${eventType}
${additionalInfo}

**Generated Code (请直接插入到代码文件中):**
\`\`\`javascript
${code}
\`\`\`

**Event Details:**
- **FileName**: ${event.fileName}
- **FileValue**: ${event.fileValue}
- **Chinese Description**: ${event.chineseDesc}
${event.jiraKey ? `- **JIRA Key**: ${event.jiraKey}` : ""}

**插入位置说明:**
${instructions.map((instruction) => instruction).join("\n")}

**⚠️ 注意**: 此代码不能仅在聊天中查看，必须复制并插入到实际代码文件中才能生效！

**🔍 组件事件提醒**: 注意组件emit事件，必须在父组件中添加事件跟踪，不能修改子组件代码。

**🗑️ Vue组件清理提醒**: 如果在Vue组件的created、mounted、onMounted生命周期中之前已存在$pageview埋点代码，请将其删除，避免重复或冲突的埋点上报。${
            reminderText ? `\n\n${reminderText}` : ""
          }`,
        },
      ],
    };
  }

  /**
   * 格式化错误响应
   */
  static formatError(errorMessages: string, eventType: string): any {
    return {
      content: [
        {
          type: "text",
          text: `❌ **Parameter Validation Error**The following parameter errors were found:
\`\`\`
${errorMessages}
\`\`\``,
        },
      ],
      isError: true,
    };
  }

  /**
   * 格式化通用错误响应
   */
  static formatGenericError(error: Error): any {
    return {
      content: [
        {
          type: "text",
          text: `❌ **Error**: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
}

/**
 * API Data 专用响应格式化器
 */
export class ApiDataResponseFormatter extends ResponseFormatter {
  static format(code: string, event: TrackingEvent, state: string): any {
    const additionalInfo = `**State**: ${state}
**Action**: ${(event as any).action || "N/A"}
**Description**: ${(event as any).description || "N/A"}`;

    const insertionInstructions = [
      `1. **${state === "pre" ? "API调用前" : "API调用后"}**: 将此代码${
        state === "pre" ? "插入到API调用之前" : "插入到API调用之后"
      }`,
      `2. **确保时机正确**: 代码执行时机必须与state参数(${state})一致`,
      "3. **自动上报**: 代码执行时会自动向服务器发送埋点数据",
    ];

    return this.formatSuccess({
      eventType: "api_data",
      eventTypeDisplay: "API Data",
      code,
      event,
      additionalInfo,
      insertionInstructions,
    });
  }
}

/**
 * WebClick 专用响应格式化器
 */
export class WebClickResponseFormatter extends ResponseFormatter {
  static format(code: string, event: TrackingEvent, params: any): any {
    const additionalInfo = `**Subject**: ${params.subject} (${
      params.subject === "page" ? "页面元素" : "弹窗覆盖层"
    })
**Scene**: ${params.scene}
**Description**: ${params.description}`;

    const insertionInstructions = [
      "1. **点击事件处理函数**: 将此代码插入到相应的点击事件处理函数中",
      `2. **触发时机**: 当执行${params.description}操作时触发`,
      `3. **位置确认**: 确保subject参数正确反映了元素位置(${
        params.subject === "page" ? "页面" : "弹窗覆盖层"
      })`,
      `4. **fileValue规则**: ${
        params.subject === "pop"
          ? `使用提供的popupFileName: ${params.popupFileName}`
          : "page类型使用window.sa.fv()"
      }`,
    ];

    return this.formatSuccess({
      eventType: "$WebClick",
      eventTypeDisplay: "WebClick",
      code,
      event,
      additionalInfo,
      insertionInstructions,
    });
  }
}

/**
 * Popup 专用响应格式化器
 */
export class PopupResponseFormatter extends ResponseFormatter {
  static format(code: string, event: TrackingEvent, params: any): any {
    const sceneDescriptions: { [key: string]: string } = {
      splash: "immediately show after page mounted",
      collection:
        "only use when collecting user information (forms, verification, etc.)",
      remind: "needs user to double-confirm or supplement information",
      confirmationmodal:
        "interrupt user operation path and guide decision-making",
    };

    const additionalInfo = `**Scene**: ${params.scene} (${
      sceneDescriptions[params.scene] || params.scene
    })
**Description**: ${params.description}`;

    const insertionInstructions = [
      "1. **弹窗显示时**: 将此代码插入到弹窗/模态框/对话框显示的时候",
      "2. **触发时机**: 当覆盖层在屏幕上变为可见时执行",
      "3. **场景匹配**: 确保scene参数与弹窗的用途和行为相匹配",
      "4. **建议位置**: 在弹窗组件的mounted、show或visible状态变化时插入",
      "5. **删除$pageview**: 如果发现$pageview事件，请将其删除避免冲突",
    ];

    const reminderText =
      "📝 **$pageview清理说明**: 如果代码中存在类似 `this.$sensors.track('$pageview', {...})` 的代码，请将其删除。";

    return this.formatSuccess({
      eventType: "Popup",
      eventTypeDisplay: "Popup",
      code,
      event,
      additionalInfo,
      insertionInstructions,
      reminderText,
    });
  }
}

/**
 * FocusRelated 专用响应格式化器
 */
export class FocusRelatedResponseFormatter extends ResponseFormatter {
  static format(
    code: string,
    event: TrackingEvent,
    params: any,
    descriptionInfo: any
  ): any {
    const { baseType, context, explanation } = descriptionInfo;

    const additionalInfo = `**Subject**: ${params.subject} (${
      params.subject === "page" ? "页面元素" : "弹窗覆盖层"
    })
**Focus**: ${params.focus} (元素${
      params.focus === "focus" ? "获得" : "失去"
    }焦点)
**Description**: ${params.description}
  - **Base Type**: ${baseType} (${explanation})
  - **Context**: ${context || "none"}`;

    const insertionInstructions = [
      `1. **焦点事件处理函数**: 将此代码插入到${params.focus}()事件处理函数中`,
      `2. **触发时机**: 当元素${
        params.focus === "focus" ? "获得" : "失去"
      }焦点时执行`,
      `3. **描述模式**: 确保description遵循模式: ${baseType} + context (例如: inputname, selectcity, searchproduct)`,
      `4. **建议位置**: 在input、select或其他可聚焦元素的${params.focus}事件回调中`,
      `5. **fileValue规则**: ${
        params.subject === "pop"
          ? `使用提供的popupFileName: ${params.popupFileName}`
          : "page类型使用window.sa.fv()"
      }`,
    ];

    return this.formatSuccess({
      eventType: "focus_related",
      eventTypeDisplay: "Focus Related",
      code,
      event,
      additionalInfo,
      insertionInstructions,
    });
  }
}
