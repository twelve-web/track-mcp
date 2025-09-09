import {
  FocusRelatedParamsSchema,
  FocusRelatedParams,
  TrackingEvent,
  EventType,
} from "../types/tracking.js";
import {
  DescriptionValidator,
  JiraUtils,
  FileNameBuilder,
  FileValueBuilder,
  InitPrefixExtractor,
} from "../utils/shared.js";
import { TrackingCodeGenerator } from "../utils/code-generator.js";
import { FocusRelatedResponseFormatter } from "../utils/response-formatter.js";
import { ErrorHandler } from "../utils/error-handler.js";

// 获取描述类型说明
function getDescriptionTypeInfo(description: string): {
  baseType: string;
  context: string;
  explanation: string;
} {
  if (description.startsWith("input")) {
    return {
      baseType: "input",
      context: description.slice(5),
      explanation: "input element focus event",
    };
  } else if (description.startsWith("select")) {
    return {
      baseType: "select",
      context: description.slice(6),
      explanation: "select operation - user pick or select from options",
    };
  } else if (description.startsWith("search")) {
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

// 辅助函数：构建fileName
function buildFileName(params: FocusRelatedParams): string {
  // 注意：business参数应该取用户代码中init函数的prefix值
  const { environment, business, subject, focus, description } = params;

  // 验证description
  DescriptionValidator.validate(description);

  return FileNameBuilder.build(
    environment,
    business || "unknown",
    subject,
    focus,
    description
  );
}

// 辅助函数：生成fileValue
function buildFileValue(params: FocusRelatedParams): string {
  return FileValueBuilder.buildForSubject(params.subject, params.popupFileName);
}

// 生成埋点代码
function generateTrackingCode(params: FocusRelatedParams): string {
  const fileName = buildFileName(params);
  const fileValue = buildFileValue(params);
  const jiraKey =
    params.jiraKey || JiraUtils.extractFromContextOrBranch(params.context);
  const { baseType } = getDescriptionTypeInfo(params.description);

  return TrackingCodeGenerator.generateFocusRelated(
    fileName,
    fileValue,
    params.chineseDesc,
    params.subject,
    params.focus,
    baseType,
    jiraKey
  );
}

// 主要处理函数
export const handleFocusRelatedTool = ErrorHandler.wrapToolHandler(
  async (args: unknown): Promise<any> => {
    let params = args as any;

    // 如果没有提供business参数，尝试自动扫描文件提取
    if (!params.business) {
      const autoExtractedPrefix = InitPrefixExtractor.autoExtractPrefix();
      if (autoExtractedPrefix) {
        params = { ...params, business: autoExtractedPrefix };
        console.log(`Auto-extracted business prefix: ${autoExtractedPrefix}`);
      }
    }

    // 验证参数
    const validatedParams = FocusRelatedParamsSchema.parse(params);

    // 生成追踪代码
    const code = generateTrackingCode(validatedParams);

    // 构建事件对象
    const event: TrackingEvent = {
      eventType: EventType.FOCUS_RELATED,
      fileName: buildFileName(validatedParams),
      fileValue: buildFileValue(validatedParams),
      jiraKey:
        validatedParams.jiraKey ||
        JiraUtils.extractFromContextOrBranch(validatedParams.context),
      chineseDesc: validatedParams.chineseDesc,
    };

    const descriptionInfo = getDescriptionTypeInfo(validatedParams.description);

    return FocusRelatedResponseFormatter.format(
      code,
      event,
      validatedParams,
      descriptionInfo
    );
  },
  "focus_related"
);
