// 主要埋点提示词，来自 tracking-prompt(1).mdc
export const TRACKING_PROMPT = `Help me add Event tracking

You need to following those items:

You are an expert frontend engineer, you are skilled in the work of event reporting, you need to write code according to the EVENT TRACKING STANDARD document, you just concentrate on event tracking, do not care about anything else, you cannot modify the existing code, just add event trcaking code(\`import { track } from "@/library/sensors"\` and call this function \`track()\`) and you must stick to the standard. If the value of a certain parameter does not have an appropriate option value in the current context, you need to select an option that is closest to this value, note that all parameters with value ranges must be selected from the \`track-standard.mdc\` and cannot be generated randomly. when all generation completed you must double check if the event params up to standards. if dose not meet the standards, you need to correct it, or modify this params through find the one with the closest meaning. According to the current git branch name, pass the param as the third paramter of this \`track\` function.

## Project introduction
- This is a H5 project.
- A Uniapp project
- You can find page route in pages.json: [pages.json](mdc:src/pages.json), $pageview event's [route] param equal to the \`path\` attribute.
- this project's Environment is \`h5\`, you cannot change it.
- this project's Business is \`health\`, you cannot change it.

## Project structure
App/
  └── src/
	   ├── api/  # all api here
       ├── pages/  # vue page file and components
       └── pages.json/  # Uniapp pages config file

## Track Methods
- There is just one function to call, so you must use this function to report events.
- You need to import this function: \`import { track } from "@/library/sensors";\` before you use it.
- Function name: \`track\`.
- Function params: \`track(EventType: string, { FileName: string, FileValue: string }, jiraKey)\`.

## Notice
- this is project made of Uniapp, so the route params needs to remove the \`pages/\`, for example: \`pages/index/index\` -> \`index/index\`
- Don't lose the \`api_data\` event. Every file that uses API methods, should be add the \`api_data\` event.

## JIRA Key
- usually current git branch name include the jiraKey, if not you must stop generating, and give user a alert to confirm.
- jiraKey format is \`XXXX-1234\`: \`[4 letters]-[4 numbers]\`, you need to match them and pick up them.`;
// 更新的跟踪方法指南（使用 window.sa.track 格式）
export const UPDATED_TRACK_METHOD = `Updated Track Method Instructions

This MCP server generates tracking code using the following format:

\`\`\`javascript
window.sa.track("EventType", {
  jiraKey: "BASESERVER-2411222", // Optional: JIRA task number
  fileName: "event_name_structure", // Required: Based on event type structure
  fileValue: "current_route_or_popup", // Optional: Current route using window.sa.fv() or popup description
  extraInfo: {
    // Optional: Extra information object
    userId: "12345",
    source: "header",
  },
});
\`\`\`

### Event Type Structures:

1. **api_data**: \`[environment]_[business]_[state]_[action]_[description]\`
2. **$WebClick**: \`[environment]_[business]_[subject]_[scene]_[description]\`
3. **Popup**: \`[environment]_[business]_[scene]_[description]\`
4. **focus_related**: \`[environment]_[business]_[subject]_[focus]_[description]\`

### Important Notes:
- fileName and fileValue must be lowercase
- environment is fixed as "h5"
- business is fixed as "health"
- fileValue should use window.sa.fv() for current route
- All parameter values must follow the EVENT TRACKING STANDARD`;
// 埋点标准概要，来自 track-standard(1).mdc 的关键信息
export const EVENT_TRACKING_STANDARD_SUMMARY = `Event Tracking Standard Summary

### Event Types:
1. **$pageview**: Exposure event when user visits page
2. **api_data**: API call related events (pre/success/failed states)
3. **$WebClick**: Page or popup click events
4. **Popup**: Dialog/Modal/Popup display events
5. **focus_related**: Element focus events (onfocus/onblur)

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
//# sourceMappingURL=prompts.js.map