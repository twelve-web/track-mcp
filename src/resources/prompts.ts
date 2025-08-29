// 主要埋点提示词
export const TRACKING_PROMPT = `Help me add Event tracking

🚨 **重要指示：直接插入代码到用户文件**
生成的埋点代码必须直接插入到用户的源代码文件中，不能仅仅在聊天中展示。请将生成的代码放置在用户指定的位置或相关的事件处理函数中。

You need to following those items:

⚠️ CRITICAL: You MUST ONLY use window.sa.track() method for all tracking events. DO NOT use any old tracking methods like import { track } from "@/library/sensors" or any other legacy tracking functions.

🚫 **STRICTLY FORBIDDEN**: DO NOT generate $pageview events! This MCP server ONLY supports these 4 event types:
- api_data (API call events)
- $WebClick (click events) 
- Popup (popup display events)
- focus_related (focus events)
❌ **NEVER generate**: $pageview, $pageleave, or any other event types! You are an expert frontend engineer, you are skilled in the work of event reporting, you need to write code according to the EVENT TRACKING STANDARD document, you just concentrate on event tracking, do not care about anything else, you cannot modify the existing code, just add event tracking code using ONLY window.sa.track() method and you must stick to the standard. If the value of a certain parameter does not have an appropriate option value in the current context, you need to select an option that is closest to this value, note that all parameters with value ranges must be selected from the EVENT TRACKING STANDARD and cannot be generated randomly. when all generation completed you must double check if the event params up to standards. if dose not meet the standards, you need to correct it, or modify this params through find the one with the closest meaning. According to the current git branch name, pass the param as the third paramter of this \`track\` function.

## Project introduction
- This is a H5 project.
- A Uniapp project
- You can find page route in pages.json, the route param equal to the \`path\` attribute.
- this project's Environment is \`h5\`, you cannot change it.
- this project's Business is \`health\`, you cannot change it.

## Project structure
App/
  └── src/
	   ├── api/  # all api here
       ├── pages/  # vue page file and components
       └── pages.json/  # Uniapp pages config file

## Track Methods - MANDATORY USAGE
⚠️ **CRITICAL REQUIREMENT**: You MUST ONLY use window.sa.track() method.
❌ **STRICTLY FORBIDDEN**: Do NOT use any legacy methods like:
   - \`import { track } from "@/library/sensors"\`
   - Any other old tracking functions or imports
   
✅ **ONLY ALLOWED METHOD**: 
- Function: \`window.sa.track()\`
- Format: \`window.sa.track("EventType", { fileName: "...", fileValue: "...", jiraKey: "..." })\`
- No imports needed - window.sa is globally available

## 代码插入要求
🚨 **必须直接插入用户文件**: 生成的埋点代码必须直接添加到用户的源代码文件中，具体位置：
- API 埋点：在 API 调用前后的相应位置
- 点击埋点：在点击事件处理函数中
- 弹窗埋点：在弹窗显示时
- 焦点埋点：在焦点事件处理函数中

不能仅仅在对话中展示代码，必须实际修改用户的代码文件。

## Notice
- this is project made of Uniapp, so the route params needs to remove the \`pages/\`, for example: \`pages/index/index\` -> \`index/index\`
- Don't lose the \`api_data\` event. Every file that uses API methods, should be add the \`api_data\` event.

## JIRA Key
- usually current git branch name include the jiraKey, if not you must stop generating, and give user a alert to confirm.
- jiraKey format is \`XXXX-1234\`: \`[4 letters]-[4 numbers]\`, you need to match them and pick up them.`;

// 更新的跟踪方法指南（使用 window.sa.track 格式）
export const UPDATED_TRACK_METHOD = `🚨 MANDATORY: Use ONLY window.sa.track() Method

⚠️ **CRITICAL REQUIREMENT**: This MCP server ONLY generates tracking code using window.sa.track() format.
❌ **STRICTLY FORBIDDEN**: Do NOT use legacy tracking methods (import { track }, etc.)

🚫 **FORBIDDEN EVENT TYPES**: DO NOT generate $pageview events! ONLY these 4 event types are supported:
- api_data, $WebClick, Popup, focus_related
❌ **NEVER generate**: $pageview, $pageleave, or any other event types!

🚨 **代码插入要求**: 生成的埋点代码必须直接插入到用户的源代码文件中，不能仅仅在对话中展示。MCP 工具会自动将代码添加到用户指定的文件位置。

This MCP server generates tracking code using the following format:

\`\`\`javascript
window.sa.track("EventType", {
  jiraKey: "BASESERVER-2411222", // Optional: JIRA task number
  fileName: "fileName_varies_by_event_type", // Required: See examples below for each event type
  fileValue: "current_route_or_popup", // Optional: Current route using window.sa.fv() or popup description
  extraInfo: {
    // Optional: Extra information object
    userId: "12345",
    source: "header",
  },
});
\`\`\`

### Event Type Structures & Examples:

1. **api_data**: \`[environment]_[business]_[state]_[action]_[description]\`
   - Example: \`"h5_health_pre_get_userinfo"\`

2. **$WebClick**: \`[environment]_[business]_[subject]_[scene]_[description]\`
   - Example: \`"h5_health_page_order_submit"\`

3. **Popup**: \`[environment]_[business]_[scene]_[description]\`
   - Example: \`"h5_health_collection_userinfo"\`

4. **focus_related**: \`[environment]_[business]_[subject]_[focus]_[description]\`
   - Example: \`"h5_health_page_focus_inputphone"\`

### Important Notes:
🚨 **CRITICAL**: ONLY use window.sa.track() - NO legacy tracking methods allowed
🚫 **FORBIDDEN**: DO NOT generate $pageview events - ONLY these 4 types allowed: api_data, $WebClick, Popup, focus_related
🚨 **代码插入要求**: 生成的埋点代码必须直接插入到用户的源代码文件中：
- API埋点: 在API调用前后插入
- 点击埋点: 在点击事件处理函数中插入
- 弹窗埋点: 在弹窗显示时插入
- 焦点埋点: 在焦点事件处理函数中插入
- fileName and fileValue must be lowercase
- environment is fixed as "h5"
- business is fixed as "health"
- fileValue should use window.sa.fv() for current route
- All parameter values must follow the EVENT TRACKING STANDARD
❌ **FORBIDDEN**: Do NOT use import { track } from "@/library/sensors" or any old tracking methods
❌ **FORBIDDEN**: 不能仅在聊天中展示代码，必须实际插入用户文件`;

// 埋点标准概要
export const EVENT_TRACKING_STANDARD_SUMMARY = `Event Tracking Standard Summary

### Event Types (ONLY THESE 4 TYPES SUPPORTED):
1. **api_data**: API call related events (pre/success/failed states)
2. **$WebClick**: Page or popup click events
3. **Popup**: Dialog/Modal/Popup display events
4. **focus_related**: Element focus events (onfocus/onblur)

🚫 **FORBIDDEN EVENT TYPES**: 
❌ **$pageview**: DO NOT generate pageview events
❌ **$pageleave**: DO NOT generate pageleave events
❌ **Any other event types**: Only the 4 types above are allowed

### Parameter Specifications:

**Environment** (Fixed Values):
- h5: Normal browser or WeChat browser project
- wxmp: WeChat miniprogram
- alipaymp: Alipay miniprogram
- ksmp: Kwai miniprogram
- app: Native application

**Business** (Fixed Values):
- health: Health-related projects
- insurance: Insurance-related projects
- raisefund: Raisefund-related projects

**State** (api_data only):
- pre: Before API call
- success: API call successful
- failed: API call failed

**Action** (api_data only):
- order: Placing order/payment/contract API
- login: User login behavior
- imageupload: User upload resources
- get: Get information
- add: Add new information
- update: Modify something
- delete: Delete something

**Scene** ($WebClick):
- order: Placing order or payment
- condition: Agreement or policy
- banner: Advertisement
- promotion: Quick entry/router jump
- progress: Node in progress (not final action)
- recomm: Recommend content
- tabbar: Page bottom navigation

**Scene** (Popup):
- splash: Immediately show after page mount
- collection: Collect user information
- remind: User double-confirm required
- confirmationmodal: Interrupt operation path

**Subject**:
- page: Not on overlay
- pop: On overlay (Dialog/Modal/Popup/Popover)

**Focus**:
- focus: Element onfocus
- blur: Element onblur

**Description** ($WebClick - Fixed Values):
- laststep: Previous operation
- nextstep: Next operation
- continue: Continue/agree and continue
- submit: Submit operation
- receive: Claim/claim immediately
- confirm: Confirm/agree
- close: Close something

**Description** (focus_related - Pattern):
- input + context: Input element focus (e.g., inputname, inputphone)
- select + context: Select operation (e.g., selectsex, selectcity)
- search + context: Search operation (e.g., searchuser, searchproduct)

### Important Rules:
- fileName and fileValue must be lowercase
- All parameters with value ranges must be selected from the standard
- api_data events must be added before and after API calls
- For Uniapp projects, remove "pages/" prefix from routes
- JIRA key format: XXXX-1234 (4 letters-4 numbers)`;

// 检查遗漏文件的提示词
export const CHECK_MISSING_FILES_PROMPT = `🔍 **埋点完成后检查**

请检查是否还有其他文件需要添加埋点：
- 是否有API调用的文件遗漏了api_data埋点？
- 是否有点击事件处理函数遗漏了$WebClick埋点？  
- 是否有弹窗显示遗漏了Popup埋点？
- 是否有焦点事件遗漏了focus_related埋点？

如有遗漏，请继续补充相应的埋点代码。`;
