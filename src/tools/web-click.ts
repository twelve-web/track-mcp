import {
  WebClickParamsSchema,
  WebClickParams,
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
import { WebClickResponseFormatter } from "../utils/response-formatter.js";
import { ErrorHandler } from "../utils/error-handler.js";

// 辅助函数：构建fileName
function buildFileName(params: WebClickParams): string {
  // 注意：business参数应该取用户代码中init函数的prefix值
  const { environment, business, subject, scene, description } = params;

  // 验证description
  DescriptionValidator.validate(description);

  return FileNameBuilder.build(
    environment,
    business || "unknown",
    subject,
    scene,
    description
  );
}

// 辅助函数：生成fileValue
function buildFileValue(params: WebClickParams): string {
  return FileValueBuilder.buildForSubject(params.subject, params.popupFileName);
}

// 生成埋点代码
function generateTrackingCode(params: WebClickParams): string {
  const fileName = buildFileName(params);
  const fileValue = buildFileValue(params);
  const jiraKey =
    params.jiraKey || JiraUtils.extractFromContextOrBranch(params.context);

  return TrackingCodeGenerator.generateWebClick(
    fileName,
    fileValue,
    params.chineseDesc,
    params.subject,
    jiraKey
  );
}

// 主要处理函数
export const handleWebClickTool = ErrorHandler.wrapToolHandler(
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
    const validatedParams = WebClickParamsSchema.parse(params);

    // 生成追踪代码
    const code = generateTrackingCode(validatedParams);

    // 构建事件对象
    const event: TrackingEvent = {
      eventType: EventType.WEB_CLICK,
      fileName: buildFileName(validatedParams),
      fileValue: buildFileValue(validatedParams),
      jiraKey:
        validatedParams.jiraKey ||
        JiraUtils.extractFromContextOrBranch(validatedParams.context),
      chineseDesc: validatedParams.chineseDesc,
    };

    return WebClickResponseFormatter.format(code, event, validatedParams);
  },
  "$WebClick"
);
