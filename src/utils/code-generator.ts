/**
 * 埋点代码生成器
 */
export class TrackingCodeGenerator {
  /**
   * 生成埋点代码的通用方法
   */
  static generate(
    eventType: string,
    fileName: string,
    fileValue: string,
    chineseDesc: string,
    jiraKey?: string,
    comment?: string
  ): string {
    const trackingObject: any = {
      fileName,
      chineseDesc,
    };

    if (jiraKey) {
      trackingObject.jiraKey = jiraKey;
    }

    if (fileValue !== "window.sa.fv()") {
      trackingObject.fileValue = fileValue;
    }

    let code = comment ? `// ${comment}\n` : "";

    if (fileValue === "window.sa.fv()") {
      code += `window.sa.track("${eventType}", {\n`;
      if (jiraKey) {
        code += `  jiraKey: "${jiraKey}",\n`;
      }
      code += `  fileName: "${fileName}",\n`;
      code += `  chineseDesc: "${chineseDesc}",\n`;
      code += `  fileValue: window.sa.fv()\n});`;
    } else {
      code += `window.sa.track("${eventType}", ${JSON.stringify(
        trackingObject,
        null,
        2
      )});`;
    }

    return code;
  }

  /**
   * 生成API数据事件代码
   */
  static generateApiData(
    fileName: string,
    fileValue: string,
    chineseDesc: string,
    state: string,
    jiraKey?: string
  ): string {
    return this.generate(
      "api_data",
      fileName,
      fileValue,
      chineseDesc,
      jiraKey,
      `API ${state} event tracking`
    );
  }

  /**
   * 生成WebClick事件代码
   */
  static generateWebClick(
    fileName: string,
    fileValue: string,
    chineseDesc: string,
    subject: string,
    jiraKey?: string
  ): string {
    const comment = `${
      subject === "page" ? "Page" : "Popup"
    } click event tracking`;
    return this.generate(
      "$WebClick",
      fileName,
      fileValue,
      chineseDesc,
      jiraKey,
      comment
    );
  }

  /**
   * 生成Popup事件代码
   */
  static generatePopup(
    fileName: string,
    fileValue: string,
    chineseDesc: string,
    jiraKey?: string
  ): string {
    return this.generate(
      "Popup",
      fileName,
      fileValue,
      chineseDesc,
      jiraKey,
      "Popup display event tracking"
    );
  }

  /**
   * 生成Focus相关事件代码
   */
  static generateFocusRelated(
    fileName: string,
    fileValue: string,
    chineseDesc: string,
    subject: string,
    focus: string,
    baseType: string,
    jiraKey?: string
  ): string {
    const comment = `${
      subject === "page" ? "Page" : "Popup"
    } ${baseType} ${focus} event tracking`;
    return this.generate(
      "focus_related",
      fileName,
      fileValue,
      chineseDesc,
      jiraKey,
      comment
    );
  }
}
