import { z } from "zod";
export declare const EnvironmentEnum: z.ZodEnum<["h5", "wxmp", "alipaymp", "ksmp", "app"]>;
export type Environment = z.infer<typeof EnvironmentEnum>;
export declare const BusinessEnum: z.ZodEnum<["health", "insurance", "raisefund"]>;
export type Business = z.infer<typeof BusinessEnum>;
export declare const StateEnum: z.ZodEnum<["pre", "success", "failed"]>;
export type State = z.infer<typeof StateEnum>;
export declare const ActionEnum: z.ZodEnum<["order", "login", "imageupload", "get", "add", "update", "delete"]>;
export type Action = z.infer<typeof ActionEnum>;
export declare const SubjectEnum: z.ZodEnum<["page", "pop"]>;
export type Subject = z.infer<typeof SubjectEnum>;
export declare const WebClickSceneEnum: z.ZodEnum<["order", "condition", "banner", "promotion", "progress", "recomm", "tabbar"]>;
export type WebClickScene = z.infer<typeof WebClickSceneEnum>;
export declare const WebClickDescriptionEnum: z.ZodEnum<["laststep", "nextstep", "continue", "submit", "receive", "confirm", "close"]>;
export type WebClickDescription = z.infer<typeof WebClickDescriptionEnum>;
export declare const PopupSceneEnum: z.ZodEnum<["splash", "collection", "remind", "confirmationmodal"]>;
export type PopupScene = z.infer<typeof PopupSceneEnum>;
export declare const FocusEnum: z.ZodEnum<["focus", "blur"]>;
export type Focus = z.infer<typeof FocusEnum>;
export declare const BaseParamsSchema: z.ZodObject<{
    environment: z.ZodDefault<z.ZodOptional<z.ZodEnum<["h5", "wxmp", "alipaymp", "ksmp", "app"]>>>;
    business: z.ZodDefault<z.ZodOptional<z.ZodEnum<["health", "insurance", "raisefund"]>>>;
    jiraKey: z.ZodOptional<z.ZodString>;
    context: z.ZodOptional<z.ZodString>;
    extraInfo: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    environment: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app";
    business: "health" | "insurance" | "raisefund";
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
}, {
    environment?: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app" | undefined;
    business?: "health" | "insurance" | "raisefund" | undefined;
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
}>;
export declare const ApiDataParamsSchema: z.ZodObject<{
    environment: z.ZodDefault<z.ZodOptional<z.ZodEnum<["h5", "wxmp", "alipaymp", "ksmp", "app"]>>>;
    business: z.ZodDefault<z.ZodOptional<z.ZodEnum<["health", "insurance", "raisefund"]>>>;
    jiraKey: z.ZodOptional<z.ZodString>;
    context: z.ZodOptional<z.ZodString>;
    extraInfo: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
} & {
    state: z.ZodEnum<["pre", "success", "failed"]>;
    action: z.ZodEnum<["order", "login", "imageupload", "get", "add", "update", "delete"]>;
    description: z.ZodString;
    apiPath: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    environment: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app";
    business: "health" | "insurance" | "raisefund";
    state: "pre" | "success" | "failed";
    action: "order" | "login" | "imageupload" | "get" | "add" | "update" | "delete";
    description: string;
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
    apiPath?: string | undefined;
}, {
    state: "pre" | "success" | "failed";
    action: "order" | "login" | "imageupload" | "get" | "add" | "update" | "delete";
    description: string;
    environment?: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app" | undefined;
    business?: "health" | "insurance" | "raisefund" | undefined;
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
    apiPath?: string | undefined;
}>;
export declare const WebClickParamsSchema: z.ZodObject<{
    environment: z.ZodDefault<z.ZodOptional<z.ZodEnum<["h5", "wxmp", "alipaymp", "ksmp", "app"]>>>;
    business: z.ZodDefault<z.ZodOptional<z.ZodEnum<["health", "insurance", "raisefund"]>>>;
    jiraKey: z.ZodOptional<z.ZodString>;
    context: z.ZodOptional<z.ZodString>;
    extraInfo: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
} & {
    subject: z.ZodEnum<["page", "pop"]>;
    scene: z.ZodEnum<["order", "condition", "banner", "promotion", "progress", "recomm", "tabbar"]>;
    description: z.ZodEnum<["laststep", "nextstep", "continue", "submit", "receive", "confirm", "close"]>;
    pageRoute: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    environment: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app";
    business: "health" | "insurance" | "raisefund";
    description: "laststep" | "nextstep" | "continue" | "submit" | "receive" | "confirm" | "close";
    subject: "pop" | "page";
    scene: "order" | "condition" | "banner" | "promotion" | "progress" | "recomm" | "tabbar";
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
    pageRoute?: string | undefined;
}, {
    description: "laststep" | "nextstep" | "continue" | "submit" | "receive" | "confirm" | "close";
    subject: "pop" | "page";
    scene: "order" | "condition" | "banner" | "promotion" | "progress" | "recomm" | "tabbar";
    environment?: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app" | undefined;
    business?: "health" | "insurance" | "raisefund" | undefined;
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
    pageRoute?: string | undefined;
}>;
export declare const PopupParamsSchema: z.ZodObject<{
    environment: z.ZodDefault<z.ZodOptional<z.ZodEnum<["h5", "wxmp", "alipaymp", "ksmp", "app"]>>>;
    business: z.ZodDefault<z.ZodOptional<z.ZodEnum<["health", "insurance", "raisefund"]>>>;
    jiraKey: z.ZodOptional<z.ZodString>;
    context: z.ZodOptional<z.ZodString>;
    extraInfo: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
} & {
    scene: z.ZodEnum<["splash", "collection", "remind", "confirmationmodal"]>;
    description: z.ZodString;
    pageRoute: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    environment: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app";
    business: "health" | "insurance" | "raisefund";
    description: string;
    scene: "splash" | "collection" | "remind" | "confirmationmodal";
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
    pageRoute?: string | undefined;
}, {
    description: string;
    scene: "splash" | "collection" | "remind" | "confirmationmodal";
    environment?: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app" | undefined;
    business?: "health" | "insurance" | "raisefund" | undefined;
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
    pageRoute?: string | undefined;
}>;
export declare const FocusRelatedParamsSchema: z.ZodObject<{
    environment: z.ZodDefault<z.ZodOptional<z.ZodEnum<["h5", "wxmp", "alipaymp", "ksmp", "app"]>>>;
    business: z.ZodDefault<z.ZodOptional<z.ZodEnum<["health", "insurance", "raisefund"]>>>;
    jiraKey: z.ZodOptional<z.ZodString>;
    context: z.ZodOptional<z.ZodString>;
    extraInfo: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
} & {
    subject: z.ZodEnum<["page", "pop"]>;
    focus: z.ZodEnum<["focus", "blur"]>;
    description: z.ZodString;
    pageRoute: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    focus: "focus" | "blur";
    environment: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app";
    business: "health" | "insurance" | "raisefund";
    description: string;
    subject: "pop" | "page";
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
    pageRoute?: string | undefined;
}, {
    focus: "focus" | "blur";
    description: string;
    subject: "pop" | "page";
    environment?: "h5" | "wxmp" | "alipaymp" | "ksmp" | "app" | undefined;
    business?: "health" | "insurance" | "raisefund" | undefined;
    jiraKey?: string | undefined;
    context?: string | undefined;
    extraInfo?: Record<string, any> | undefined;
    pageRoute?: string | undefined;
}>;
export type ApiDataParams = z.infer<typeof ApiDataParamsSchema>;
export type WebClickParams = z.infer<typeof WebClickParamsSchema>;
export type PopupParams = z.infer<typeof PopupParamsSchema>;
export type FocusRelatedParams = z.infer<typeof FocusRelatedParamsSchema>;
export declare enum EventType {
    API_DATA = "api_data",
    WEB_CLICK = "$WebClick",
    POPUP = "Popup",
    FOCUS_RELATED = "focus_related"
}
export interface ToolResult {
    content: Array<{
        type: "text";
        text: string;
    }>;
    isError?: boolean;
}
export interface TrackingEvent {
    eventType: EventType;
    jiraKey?: string;
    fileName: string;
    fileValue?: string;
    extraInfo?: Record<string, any>;
}
//# sourceMappingURL=tracking.d.ts.map