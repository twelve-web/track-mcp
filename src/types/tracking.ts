import { z } from "zod";

// ====== 基础枚举定义 ======

// 环境参数枚举（固定规范）
export const EnvironmentEnum = z.enum([
  "h5",
  "wxmp",
  "alipaymp",
  "ksmp",
  "app",
]);
export type Environment = z.infer<typeof EnvironmentEnum>;

// 业务参数枚举（固定规范）
export const BusinessEnum = z.enum(["health", "insurance", "raisefund"]);
export type Business = z.infer<typeof BusinessEnum>;

// 状态参数枚举（固定规范，仅用于api_data）
export const StateEnum = z.enum(["pre", "success", "failed"]);
export type State = z.infer<typeof StateEnum>;

// 动作参数枚举（固定规范，仅用于api_data）
export const ActionEnum = z.enum([
  "order",
  "login",
  "imageupload",
  "get",
  "add",
  "update",
  "delete",
]);
export type Action = z.infer<typeof ActionEnum>;

// 主体参数枚举（固定规范）
export const SubjectEnum = z.enum(["page", "pop"]);
export type Subject = z.infer<typeof SubjectEnum>;

// WebClick场景参数枚举（固定规范）
export const WebClickSceneEnum = z.enum([
  "order",
  "condition",
  "banner",
  "promotion",
  "progress",
  "recomm",
  "tabbar",
]);
export type WebClickScene = z.infer<typeof WebClickSceneEnum>;

// WebClick描述参数枚举（固定规范）
export const WebClickDescriptionEnum = z.enum([
  "laststep",
  "nextstep",
  "continue",
  "submit",
  "receive",
  "confirm",
  "close",
]);
export type WebClickDescription = z.infer<typeof WebClickDescriptionEnum>;

// Popup场景参数枚举（固定规范）
export const PopupSceneEnum = z.enum([
  "splash",
  "collection",
  "remind",
  "confirmationmodal",
]);
export type PopupScene = z.infer<typeof PopupSceneEnum>;

// 焦点参数枚举（固定规范）
export const FocusEnum = z.enum(["focus", "blur"]);
export type Focus = z.infer<typeof FocusEnum>;

// ====== Schema 定义 ======

// 基础参数Schema
export const BaseParamsSchema = z.object({
  environment: EnvironmentEnum.optional().default("h5"),
  business: BusinessEnum.optional().default("health"),
  jiraKey: z
    .string()
    .regex(/^[A-Z]{4}-\d{4}$/)
    .optional(),
  context: z.string().optional(),
  chineseDesc: z.string().max(20, "中文描述不能超过20个字符"),
});

// API数据事件参数Schema
export const ApiDataParamsSchema = BaseParamsSchema.extend({
  state: StateEnum,
  action: ActionEnum,
  description: z.string(),
  apiPath: z.string().optional(),
});

// WebClick事件参数Schema
export const WebClickParamsSchema = BaseParamsSchema.extend({
  subject: SubjectEnum,
  scene: WebClickSceneEnum,
  description: WebClickDescriptionEnum,
  pageRoute: z.string().optional(),
  popupFileName: z.string().optional(),
}).refine(
  (data) => {
    // 如果subject为pop，则popupFileName必须提供
    if (data.subject === "pop" && !data.popupFileName) {
      return false;
    }
    return true;
  },
  {
    message: "popupFileName is required when subject is 'pop'",
    path: ["popupFileName"],
  }
);

// Popup事件参数Schema
export const PopupParamsSchema = BaseParamsSchema.extend({
  scene: PopupSceneEnum,
  description: z.string(),
  pageRoute: z.string().optional(),
});

// Focus相关事件参数Schema
export const FocusRelatedParamsSchema = BaseParamsSchema.extend({
  subject: SubjectEnum,
  focus: FocusEnum,
  description: z.string().regex(/^(input|select|search)[a-z0-9]*$/),
  pageRoute: z.string().optional(),
  popupFileName: z.string().optional(),
}).refine(
  (data) => {
    // 如果subject为pop，则popupFileName必须提供
    if (data.subject === "pop" && !data.popupFileName) {
      return false;
    }
    return true;
  },
  {
    message: "popupFileName is required when subject is 'pop'",
    path: ["popupFileName"],
  }
);

// ====== 类型定义 ======

export type ApiDataParams = z.infer<typeof ApiDataParamsSchema>;
export type WebClickParams = z.infer<typeof WebClickParamsSchema>;
export type PopupParams = z.infer<typeof PopupParamsSchema>;
export type FocusRelatedParams = z.infer<typeof FocusRelatedParamsSchema>;

// 埋点事件类型枚举
export enum EventType {
  API_DATA = "api_data",
  WEB_CLICK = "$WebClick",
  POPUP = "Popup",
  FOCUS_RELATED = "focus_related",
}

// 工具返回结果接口
export interface ToolResult {
  content: Array<{
    type: "text";
    text: string;
  }>;
  isError?: boolean;
}

// 跟踪事件接口
export interface TrackingEvent {
  eventType: EventType;
  jiraKey?: string;
  fileName: string;
  fileValue?: string;
  chineseDesc: string;
}
