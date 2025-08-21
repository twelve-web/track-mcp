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
// 业务参数枚举（固定规范）
export const BusinessEnum = z.enum(["health", "insurance", "raisefund"]);
// 状态参数枚举（固定规范，仅用于api_data）
export const StateEnum = z.enum(["pre", "success", "failed"]);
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
// 主体参数枚举（固定规范）
export const SubjectEnum = z.enum(["page", "pop"]);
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
// Popup场景参数枚举（固定规范）
export const PopupSceneEnum = z.enum([
    "splash",
    "collection",
    "remind",
    "confirmationmodal",
]);
// 焦点参数枚举（固定规范）
export const FocusEnum = z.enum(["focus", "blur"]);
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
});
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
});
// 埋点事件类型枚举
export var EventType;
(function (EventType) {
    EventType["API_DATA"] = "api_data";
    EventType["WEB_CLICK"] = "$WebClick";
    EventType["POPUP"] = "Popup";
    EventType["FOCUS_RELATED"] = "focus_related";
})(EventType || (EventType = {}));
//# sourceMappingURL=tracking.js.map