#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";

// Import prompt resources
import {
  TRACKING_PROMPT,
  UPDATED_TRACK_METHOD,
  EVENT_TRACKING_STANDARD_SUMMARY,
  CHECK_MISSING_FILES_PROMPT,
} from "./resources/prompts.js";

// Import tool implementations
import { handleApiDataTool } from "./tools/api-data.js";
import { handleWebClickTool } from "./tools/web-click.js";
import { handlePopupTool } from "./tools/popup.js";
import { handleFocusRelatedTool } from "./tools/focus-related.js";

class TrackingMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "mcp-ai-track",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
          prompts: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupPromptHandlers();
    this.setupErrorHandling();
  }

  private setupToolHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "api_data",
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
                    "Description parameter (context-dependent, no fixed specification): describe the API action, e.g., phone, gominepage, userinfo",
                },
                apiPath: {
                  type: "string",
                  description: "Optional: API path or method name",
                },
                environment: {
                  type: "string",
                  enum: ["h5", "wxmp", "alipaymp", "ksmp", "app"],
                  default: "h5",
                  description: "Environment parameter (fixed: h5)",
                },
                business: {
                  type: "string",
                  enum: ["health", "insurance", "raisefund"],
                  default: "health",
                  description: "Business parameter (fixed: health)",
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
                    "MANDATORY: Chinese description of the event (max 20 characters). You must analyze the API context and generate appropriate Chinese text. Examples: '用户登录请求', '获取订单数据', '支付接口调用'. DO NOT skip this parameter!",
                },
              },
              required: ["state", "action", "description", "chineseDesc"],
            },
          },
          {
            name: "web_click",
            description:
              "Generate $WebClick event tracking code. Handles page and popup click events. 🎯 SMART JIRA DETECTION: Automatically extracts JIRA keys from git branch names or code context when not explicitly provided. 🔑 JIRA KEY REMINDER: If you know the JIRA task number (format: XXXX-1234), please provide it in jiraKey parameter or include it in context - it helps track development tasks! ⚠️ REQUIRED: You MUST provide chineseDesc parameter - generate a concise Chinese description (max 20 chars) based on the click context, e.g. '提交订单按钮', '关闭弹窗', '下一步操作'.",
            inputSchema: {
              type: "object",
              properties: {
                subject: {
                  type: "string",
                  enum: ["page", "pop"],
                  description:
                    "Subject parameter (fixed specification): page/pop",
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
                  enum: [
                    "laststep",
                    "nextstep",
                    "continue",
                    "submit",
                    "receive",
                    "confirm",
                    "close",
                  ],
                  description:
                    "Description parameter (fixed specification): laststep/nextstep/continue/submit/receive/confirm/close",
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
                  enum: ["health", "insurance", "raisefund"],
                  default: "health",
                  description: "Business parameter (fixed: health)",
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
                    "MANDATORY: Chinese description of the event (max 20 characters). You must analyze the click context and generate appropriate Chinese text. Examples: '提交订单按钮', '关闭弹窗', '下一步操作'. DO NOT skip this parameter!",
                },
              },
              required: ["subject", "scene", "description", "chineseDesc"],
            },
          },
          {
            name: "popup",
            description:
              "Generate Popup event tracking code. Handles popup display events. 🎯 SMART JIRA DETECTION: Automatically extracts JIRA keys from git branch names or code context when not explicitly provided. 🔑 JIRA KEY REMINDER: If you know the JIRA task number (format: XXXX-1234), please provide it in jiraKey parameter or include it in context - it helps track development tasks! ⚠️ REQUIRED: You MUST provide chineseDesc parameter - generate a concise Chinese description (max 20 chars) based on the popup context, e.g. '确认支付弹窗', '用户信息收集', '操作提醒框'.",
            inputSchema: {
              type: "object",
              properties: {
                scene: {
                  type: "string",
                  enum: ["splash", "collection", "remind", "confirmationmodal"],
                  description:
                    "Scene parameter (fixed specification): splash/collection/remind/confirmationmodal",
                },
                description: {
                  type: "string",
                  description:
                    "Description parameter (context-dependent, no fixed specification): describe the popup purpose",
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
                  enum: ["health", "insurance", "raisefund"],
                  default: "health",
                  description: "Business parameter (fixed: health)",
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
                    "MANDATORY: Chinese description of the event (max 20 characters). You must analyze the popup context and generate appropriate Chinese text. Examples: '确认支付弹窗', '用户信息收集', '操作提醒框'. DO NOT skip this parameter!",
                },
              },
              required: ["scene", "description", "chineseDesc"],
            },
          },
          {
            name: "focus_related",
            description:
              "Generate focus_related event tracking code. Handles element focus events. 🎯 SMART JIRA DETECTION: Automatically extracts JIRA keys from git branch names or code context when not explicitly provided. 🔑 JIRA KEY REMINDER: If you know the JIRA task number (format: XXXX-1234), please provide it in jiraKey parameter or include it in context - it helps track development tasks! ⚠️ REQUIRED: You MUST provide chineseDesc parameter - generate a concise Chinese description (max 20 chars) based on the focus context, e.g. '输入手机号', '选择城市', '搜索用户'.",
            inputSchema: {
              type: "object",
              properties: {
                subject: {
                  type: "string",
                  enum: ["page", "pop"],
                  description:
                    "Subject parameter (fixed specification): page/pop",
                },
                focus: {
                  type: "string",
                  enum: ["focus", "blur"],
                  description:
                    "Focus parameter (fixed specification): focus/blur",
                },
                description: {
                  type: "string",
                  pattern: "^(input|select|search)[a-z0-9]*$",
                  description:
                    "Description parameter (base type + context): input*/select*/search* followed by lowercase context description",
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
                  enum: ["health", "insurance", "raisefund"],
                  default: "health",
                  description: "Business parameter (fixed: health)",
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
                    "MANDATORY: Chinese description of the event (max 20 characters). You must analyze the focus context and generate appropriate Chinese text. Examples: '输入手机号', '选择城市', '搜索用户'. DO NOT skip this parameter!",
                },
              },
              required: ["subject", "focus", "description", "chineseDesc"],
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        const { name, arguments: args } = request.params;

        switch (name) {
          case "api_data":
            return await handleApiDataTool(args);
          case "web_click":
            return await handleWebClickTool(args);
          case "popup":
            return await handlePopupTool(args);
          case "focus_related":
            return await handleFocusRelatedTool(args);
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${
                error instanceof Error
                  ? error.message
                  : "Unknown error occurred"
              }`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private setupPromptHandlers(): void {
    // Handle prompt requests
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => {
      return {
        prompts: [
          {
            name: "tracking_prompt",
            description:
              "Main tracking prompt with EVENT TRACKING STANDARD document instructions",
          },
          {
            name: "updated_track_method",
            description:
              "Updated track method instructions with window.sa.track format",
          },
          {
            name: "event_tracking_standard",
            description:
              "Event Tracking Standard summary with parameter structures",
          },
          {
            name: "check_missing_files",
            description:
              "Prompt to check for missing tracking files after completion",
          },
        ],
      };
    });

    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      const { name } = request.params;

      switch (name) {
        case "tracking_prompt":
          return {
            description: "Main tracking prompt for event tracking",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: TRACKING_PROMPT,
                },
              },
            ],
          };
        case "updated_track_method":
          return {
            description: "Updated track method with window.sa.track format",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: UPDATED_TRACK_METHOD,
                },
              },
            ],
          };
        case "event_tracking_standard":
          return {
            description: "Event Tracking Standard summary",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: EVENT_TRACKING_STANDARD_SUMMARY,
                },
              },
            ],
          };
        case "check_missing_files":
          return {
            description: "Check for missing tracking files",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: CHECK_MISSING_FILES_PROMPT,
                },
              },
            ],
          };
        default:
          throw new Error(`Unknown prompt: ${name}`);
      }
    });
  }

  private setupErrorHandling(): void {
    this.server.onerror = (error) => {
      console.error("[MCP Error]", error);
    };

    process.on("SIGINT", async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Track MCP server running on stdio");
  }
}

// Start the server
const server = new TrackingMCPServer();
server.run().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
