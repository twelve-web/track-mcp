import {
  ApiDataParamsSchema,
  ApiDataParams,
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
import { ApiDataResponseFormatter } from "../utils/response-formatter.js";
import { ErrorHandler } from "../utils/error-handler.js";

// 辅助函数：构建fileName
function buildFileName(params: ApiDataParams): string {
  // 注意：business参数应该取用户代码中init函数的prefix值
  const { environment, business, state, action, description } = params;

  // 验证description
  DescriptionValidator.validate(description);

  return FileNameBuilder.build(
    environment,
    business || "unknown",
    state,
    action,
    description
  );
}

// 辅助函数：生成fileValue
function buildFileValue(params: ApiDataParams): string {
  return FileValueBuilder.buildForApiData();
}

// 生成埋点代码
function generateTrackingCode(params: ApiDataParams): string {
  const fileName = buildFileName(params);
  const fileValue = buildFileValue(params);
  const jiraKey =
    params.jiraKey || JiraUtils.extractFromContextOrBranch(params.context);

  return TrackingCodeGenerator.generateApiData(
    fileName,
    fileValue,
    params.chineseDesc,
    params.state,
    jiraKey
  );
}

// 主要处理函数
export const handleApiDataTool = ErrorHandler.wrapToolHandler(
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
    const validatedParams = ApiDataParamsSchema.parse(params);

    // 生成追踪代码
    const code = generateTrackingCode(validatedParams);

    // 构建事件对象
    const event: TrackingEvent = {
      eventType: EventType.API_DATA,
      fileName: buildFileName(validatedParams),
      fileValue: buildFileValue(validatedParams),
      jiraKey:
        validatedParams.jiraKey ||
        JiraUtils.extractFromContextOrBranch(validatedParams.context),
      chineseDesc: validatedParams.chineseDesc,
    };

    // 扩展事件对象以包含额外信息（用于响应格式化）
    const extendedEvent = {
      ...event,
      action: validatedParams.action,
      description: validatedParams.description,
    };

    return ApiDataResponseFormatter.format(
      code,
      extendedEvent,
      validatedParams.state
    );
  },
  "api_data"
);
