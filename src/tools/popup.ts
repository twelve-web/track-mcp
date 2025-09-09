import {
  PopupParamsSchema,
  PopupParams,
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
import { PopupResponseFormatter } from "../utils/response-formatter.js";
import { ErrorHandler } from "../utils/error-handler.js";

// 辅助函数：构建fileName
function buildFileName(params: PopupParams): string {
  // 注意：business参数应该取用户代码中init函数的prefix值
  const { environment, business, scene, description } = params;

  // 验证description
  DescriptionValidator.validate(description);

  return FileNameBuilder.build(
    environment,
    business || "unknown",
    scene,
    description
  );
}

// 辅助函数：生成fileValue
function buildFileValue(params: PopupParams): string {
  return FileValueBuilder.buildForPopup();
}

// 生成埋点代码
function generateTrackingCode(params: PopupParams): string {
  const fileName = buildFileName(params);
  const fileValue = buildFileValue(params);
  const jiraKey =
    params.jiraKey || JiraUtils.extractFromContextOrBranch(params.context);

  return TrackingCodeGenerator.generatePopup(
    fileName,
    fileValue,
    params.chineseDesc,
    jiraKey
  );
}

// 主要处理函数
export const handlePopupTool = ErrorHandler.wrapToolHandler(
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
    const validatedParams = PopupParamsSchema.parse(params);

    // 生成追踪代码
    const code = generateTrackingCode(validatedParams);

    // 构建事件对象
    const event: TrackingEvent = {
      eventType: EventType.POPUP,
      fileName: buildFileName(validatedParams),
      fileValue: buildFileValue(validatedParams),
      jiraKey:
        validatedParams.jiraKey ||
        JiraUtils.extractFromContextOrBranch(validatedParams.context),
      chineseDesc: validatedParams.chineseDesc,
    };

    return PopupResponseFormatter.format(code, event, validatedParams);
  },
  "Popup"
);
