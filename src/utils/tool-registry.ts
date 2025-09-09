import { handleApiDataTool } from "../tools/api-data.js";
import { handleWebClickTool } from "../tools/web-click.js";
import { handlePopupTool } from "../tools/popup.js";
import { handleFocusRelatedTool } from "../tools/focus-related.js";

/**
 * 工具处理器映射
 */
export const toolHandlers = {
  api_data: handleApiDataTool,
  web_click: handleWebClickTool,
  popup: handlePopupTool,
  focus_related: handleFocusRelatedTool,
} as const;

/**
 * 工具类型定义
 */
export type ToolName = keyof typeof toolHandlers;

/**
 * 工具配置定义
 */
export const toolConfigs = [
  {
    name: "api_data" as const,
    description:
      "Generate api_data event tracking code. Handles API call related tracking events with pre/success/failed states. 🎯 SMART JIRA DETECTION: Automatically extracts JIRA keys from git branch names or code context when not explicitly provided. 🔑 JIRA KEY REMINDER: If you know the JIRA task number (format: XXXX-1234), please provide it in jiraKey parameter or include it in context - it helps track development tasks! ⚠️ REQUIRED: You MUST provide chineseDesc parameter - generate a concise Chinese description (max 20 chars) based on the API context, e.g. '用户登录请求', '订单支付成功', '获取用户信息'.",
    inputSchema: {
      type: "object",
      properties: {
        state: {
          type: "string",
          enum: ["pre", "success", "failed"],
          description:
            "State parameter (fixed specification): pre/success/failed",
        },
        action: {
          type: "string",
          enum: [
            "order",
            "login",
            "imageupload",
            "get",
            "add",
            "update",
            "delete",
          ],
          description:
            "Action parameter (fixed specification): order/login/imageupload/get/add/update/delete",
        },
        description: {
          type: "string",
          description:
            "根据功能传入的英文描述 (MUST be English only, NO Chinese characters, underscores or spaces allowed! Use hyphens to separate multiple words)",
        },
        apiPath: {
          type: "string",
          description:
            "Optional: API path or method name (仅用于记录，不影响fileValue生成，fileValue统一使用window.sa.fv())",
        },
        environment: {
          type: "string",
          enum: ["h5", "wxmp", "alipaymp", "ksmp", "app"],
          default: "h5",
          description: "Environment parameter (fixed: h5)",
        },
        business: {
          type: "string",
          description: `Business parameter - 如果不提供，将自动扫描项目文件从init函数中提取prefix值。手动提供示例:
             import { init } from 'sensors-data-utils';
               init({
                 appName: 'H5_QSDKYF', 
                 prefix: 'health',  
               })
             应该取prefix值health`,
        },
        jiraKey: {
          type: "string",
          pattern: "^[A-Z]{4}-\\d{4}$",
          description:
            "RECOMMENDED: JIRA key in format XXXX-1234 (e.g., PROJ-1234, TASK-5678). Helps track development tasks! If not provided, tool will auto-extract from git branch or context, but manual input is preferred when available.",
        },
        context: {
          type: "string",
          description:
            "Optional: Code context for JIRA key extraction (e.g., file content, commit message, branch info). Helps auto-detect JIRA keys.",
        },
        chineseDesc: {
          type: "string",
          maxLength: 20,
          description:
            "MANDATORY: 根据当前事件功能生成中文描述 (max 20 characters). You must analyze the API context and generate appropriate Chinese text. Examples: '用户登录请求', '获取订单数据', '支付接口调用'. DO NOT skip this parameter!",
        },
      },
      required: ["state", "action", "description", "chineseDesc", "business"],
    },
  },
  {
    name: "web_click" as const,
    description:
      "Generate $WebClick event tracking code. Handles page and popup click events. 🎯 SMART JIRA DETECTION: Automatically extracts JIRA keys from git branch names or code context when not explicitly provided. 🔑 JIRA KEY REMINDER: If you know the JIRA task number (format: XXXX-1234), please provide it in jiraKey parameter or include it in context - it helps track development tasks! ⚠️ REQUIRED: You MUST provide chineseDesc parameter - generate a concise Chinese description (max 20 chars) based on the click context, e.g. '提交订单按钮', '关闭弹窗', '下一步操作'.",
    inputSchema: {
      type: "object",
      properties: {
        subject: {
          type: "string",
          enum: ["page", "pop"],
          description: "Subject parameter (fixed specification): page/pop",
        },
        scene: {
          type: "string",
          enum: [
            "order",
            "condition",
            "banner",
            "promotion",
            "progress",
            "recomm",
            "tabbar",
          ],
          description:
            "Scene parameter (fixed specification): order/condition/banner/promotion/progress/recomm/tabbar",
        },
        description: {
          type: "string",
          description:
            "根据功能传入的英文描述 (MUST be English only, NO Chinese characters, underscores or spaces allowed! Use hyphens to separate multiple words)",
        },
        pageRoute: {
          type: "string",
          description:
            "Optional: Page route (Uniapp format, pages/ prefix removed)",
        },
        environment: {
          type: "string",
          enum: ["h5", "wxmp", "alipaymp", "ksmp", "app"],
          default: "h5",
          description: "Environment parameter (fixed: h5)",
        },
        business: {
          type: "string",
          description: `Business parameter - 如果不提供，将自动扫描项目文件从init函数中提取prefix值。手动提供示例:
             import { init } from 'sensors-data-utils';
               init({
                 appName: 'H5_QSDKYF', 
                 prefix: 'health',  
               })
             应该取prefix值health`,
        },
        jiraKey: {
          type: "string",
          pattern: "^[A-Z]{4}-\\d{4}$",
          description:
            "RECOMMENDED: JIRA key in format XXXX-1234 (e.g., PROJ-1234, TASK-5678). Helps track development tasks! If not provided, tool will auto-extract from git branch or context, but manual input is preferred when available.",
        },
        context: {
          type: "string",
          description:
            "Optional: Code context for JIRA key extraction (e.g., file content, commit message, branch info). Helps auto-detect JIRA keys.",
        },
        chineseDesc: {
          type: "string",
          maxLength: 20,
          description:
            "MANDATORY: 根据当前事件功能生成中文描述 (max 20 characters). You must analyze the click context and generate appropriate Chinese text. Examples: '提交订单按钮', '关闭弹窗', '下一步操作'. DO NOT skip this parameter!",
        },
      },
      required: ["subject", "scene", "description", "chineseDesc", "business"],
    },
  },
  {
    name: "popup" as const,
    description:
      "Generate Popup event tracking code. Handles popup display events. 🎯 SMART JIRA DETECTION: Automatically extracts JIRA keys from git branch names or code context when not explicitly provided. 🔑 JIRA KEY REMINDER: If you know the JIRA task number (format: XXXX-1234), please provide it in jiraKey parameter or include it in context - it helps track development tasks! ⚠️ REQUIRED: You MUST provide chineseDesc parameter - generate a concise Chinese description (max 20 chars) based on the popup context, e.g. '确认支付弹窗', '用户信息收集', '操作提醒框'.",
    inputSchema: {
      type: "object",
      properties: {
        scene: {
          type: "string",
          enum: ["splash", "collection", "remind", "confirmationmodal"],
          description:
            "Scene parameter (fixed specification): splash/collection(only for forms & info gathering - 请检查当前功能是否真的是收集信息)/remind/confirmationmodal",
        },
        description: {
          type: "string",
          description:
            "根据功能传入的英文描述 (MUST be English only, NO Chinese characters, underscores or spaces allowed! Use hyphens to separate multiple words)",
        },
        pageRoute: {
          type: "string",
          description:
            "Optional: Page route (Uniapp format, pages/ prefix removed)",
        },
        environment: {
          type: "string",
          enum: ["h5", "wxmp", "alipaymp", "ksmp", "app"],
          default: "h5",
          description: "Environment parameter (fixed: h5)",
        },
        business: {
          type: "string",
          description: `Business parameter - 如果不提供，将自动扫描项目文件从init函数中提取prefix值。手动提供示例:
             import { init } from 'sensors-data-utils';
               init({
                 appName: 'H5_QSDKYF', 
                 prefix: 'health',  
               })
             应该取prefix值health`,
        },
        jiraKey: {
          type: "string",
          pattern: "^[A-Z]{4}-\\d{4}$",
          description:
            "RECOMMENDED: JIRA key in format XXXX-1234 (e.g., PROJ-1234, TASK-5678). Helps track development tasks! If not provided, tool will auto-extract from git branch or context, but manual input is preferred when available.",
        },
        context: {
          type: "string",
          description:
            "Optional: Code context for JIRA key extraction (e.g., file content, commit message, branch info). Helps auto-detect JIRA keys.",
        },
        chineseDesc: {
          type: "string",
          maxLength: 20,
          description:
            "MANDATORY: 根据当前事件功能生成中文描述 (max 20 characters). You must analyze the popup context and generate appropriate Chinese text. Examples: '确认支付弹窗', '用户信息收集', '操作提醒框'. DO NOT skip this parameter!",
        },
      },
      required: ["scene", "description", "chineseDesc", "business"],
    },
  },
  {
    name: "focus_related" as const,
    description:
      "Generate focus_related event tracking code. Handles element focus events. 🎯 SMART JIRA DETECTION: Automatically extracts JIRA keys from git branch names or code context when not explicitly provided. 🔑 JIRA KEY REMINDER: If you know the JIRA task number (format: XXXX-1234), please provide it in jiraKey parameter or include it in context - it helps track development tasks! ⚠️ REQUIRED: You MUST provide chineseDesc parameter - generate a concise Chinese description (max 20 chars) based on the focus context, e.g. '输入手机号', '选择城市', '搜索用户'.",
    inputSchema: {
      type: "object",
      properties: {
        subject: {
          type: "string",
          enum: ["page", "pop"],
          description: "Subject parameter (fixed specification): page/pop",
        },
        focus: {
          type: "string",
          enum: ["focus", "blur"],
          description: "Focus parameter (fixed specification): focus/blur",
        },
        description: {
          type: "string",
          pattern: "^(input|select|search)[a-z0-9-]*$",
          description:
            "根据功能传入的英文描述 (MUST be English, NO Chinese characters, underscores or spaces allowed! Use hyphens to separate words. Pattern: input*/select*/search* + context): input*/select*/search* followed by lowercase context description",
        },
        pageRoute: {
          type: "string",
          description:
            "Optional: Page route (Uniapp format, pages/ prefix removed)",
        },
        popupFileName: {
          type: "string",
          description:
            "REQUIRED when subject is 'pop': Provide the corresponding Popup event fileName as fileValue (e.g., h5_jk_collection_userinfo)",
        },
        environment: {
          type: "string",
          enum: ["h5", "wxmp", "alipaymp", "ksmp", "app"],
          default: "h5",
          description: "Environment parameter (fixed: h5)",
        },
        business: {
          type: "string",
          description: `Business parameter - 如果不提供，将自动扫描项目文件从init函数中提取prefix值。手动提供示例:
             import { init } from 'sensors-data-utils';
               init({
                 appName: 'H5_QSDKYF', 
                 prefix: 'health',  
               })
             应该取prefix值health`,
        },
        jiraKey: {
          type: "string",
          pattern: "^[A-Z]{4}-\\d{4}$",
          description:
            "RECOMMENDED: JIRA key in format XXXX-1234 (e.g., PROJ-1234, TASK-5678). Helps track development tasks! If not provided, tool will auto-extract from git branch or context, but manual input is preferred when available.",
        },
        context: {
          type: "string",
          description:
            "Optional: Code context for JIRA key extraction (e.g., file content, commit message, branch info). Helps auto-detect JIRA keys.",
        },
        chineseDesc: {
          type: "string",
          maxLength: 20,
          description:
            "MANDATORY: 根据当前事件功能生成中文描述 (max 20 characters). You must analyze the focus context and generate appropriate Chinese text. Examples: '输入手机号', '选择城市', '搜索用户'. DO NOT skip this parameter!",
        },
      },
      required: ["subject", "focus", "description", "chineseDesc", "business"],
    },
  },
];

/**
 * 工具注册器
 */
export class ToolRegistry {
  /**
   * 获取所有工具配置
   */
  static getToolConfigs() {
    return toolConfigs;
  }

  /**
   * 获取工具处理器
   */
  static getHandler(toolName: string) {
    return toolHandlers[toolName as ToolName];
  }

  /**
   * 检查工具是否存在
   */
  static hasHandler(toolName: string): boolean {
    return toolName in toolHandlers;
  }
}
