 # 埋点 MCP 工具使用指南

## 📋 目录
- [快速开始](#快速开始)
- [工具说明](#工具说明)
- [参数详解](#参数详解)
- [使用示例](#使用示例)
- [提示词资源](#提示词资源)
- [常见问题](#常见问题)

## 🚀 快速开始

### 前置条件
- Node.js 18+
- 支持MCP协议的客户端（如Claude Desktop、Cursor等）

### 安装步骤
1. 克隆或下载项目
2. 安装依赖：`npm install`
3. 构建项目：`npm run build`
4. 配置MCP客户端连接到 `node dist/server.js`

## 🛠️ 工具说明

本MCP服务器提供4个专业的埋点代码生成工具：

### 1. 🔌 api_data 工具
**用途**：生成API调用相关的埋点事件
**适用场景**：API请求前后的数据跟踪

**文件名结构**：`[environment]_[business]_[state]_[action]_[description]`
**示例**：`h5_health_pre_get_userinfo`

### 2. 🖱️ web_click 工具  
**用途**：生成页面或弹窗点击事件
**适用场景**：用户点击按钮、链接等交互行为

**文件名结构**：`[environment]_[business]_[subject]_[scene]_[description]`
**示例**：`h5_health_page_order_submit`

### 3. 📱 popup 工具
**用途**：生成弹窗显示事件
**适用场景**：Modal、Dialog、Alert等弹窗组件显示时

**文件名结构**：`[environment]_[business]_[scene]_[description]`
**示例**：`h5_health_splash_welcome`

### 4. 🎯 focus_related 工具
**用途**：生成元素焦点事件
**适用场景**：input、select等表单元素的焦点变化

**文件名结构**：`[environment]_[business]_[subject]_[focus]_[description]`
**示例**：`h5_health_page_focus_inputname`

## 📝 参数详解

### 🌐 通用参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| environment | string | "h5" | 运行环境 |
| business | string | "health" | 业务类型 |
| jiraKey | string | - | JIRA任务号（格式：XXXX-1234） |
| context | string | - | 代码上下文（用于自动提取JIRA号） |
| extraInfo | object | - | 额外信息对象 |

### 🔧 Environment（环境）选项
```
h5        - 普通浏览器或微信浏览器项目
wxmp      - 微信小程序  
alipaymp  - 支付宝小程序
ksmp      - 快手小程序
app       - 原生应用
```

### 🏢 Business（业务）选项
```
health     - 健康相关项目
insurance  - 保险相关项目  
raisefund  - 筹款相关项目
```

### 🎛️ 工具特定参数

#### api_data 工具
| 参数 | 必需 | 选项 | 说明 |
|------|------|------|------|
| state | ✅ | pre/success/failed | API调用状态 |
| action | ✅ | order/login/imageupload/get/add/update/delete | API动作类型 |
| description | ✅ | 自定义 | API功能描述 |
| apiPath | ❌ | - | API路径或方法名 |

#### web_click 工具
| 参数 | 必需 | 选项 | 说明 |
|------|------|------|------|
| subject | ✅ | page/pop | 点击位置 |
| scene | ✅ | order/condition/banner/promotion/progress/recomm/tabbar | 点击场景 |
| description | ✅ | laststep/nextstep/continue/submit/receive/confirm/close | 点击描述 |
| pageRoute | ❌ | - | 页面路由 |

#### popup 工具
| 参数 | 必需 | 选项 | 说明 |
|------|------|------|------|
| scene | ✅ | splash/collection/remind/confirmationmodal | 弹窗场景 |
| description | ✅ | 自定义 | 弹窗用途描述 |
| pageRoute | ❌ | - | 页面路由 |

#### focus_related 工具
| 参数 | 必需 | 选项 | 说明 |
|------|------|------|------|
| subject | ✅ | page/pop | 焦点位置 |
| focus | ✅ | focus/blur | 焦点状态 |
| description | ✅ | input*/select*/search* + 上下文 | 焦点描述 |
| pageRoute | ❌ | - | 页面路由 |

## 💡 使用示例

### 示例1：API调用埋点
```json
{
  "name": "api_data",
  "arguments": {
    "state": "pre",
    "action": "get", 
    "description": "userinfo",
    "jiraKey": "TASK-1234"
  }
}
```

**生成代码**：
```javascript
// API pre event tracking
window.sa.track("api_data", {
  jiraKey: "TASK-1234",
  fileName: "h5_health_pre_get_userinfo",
  fileValue: window.sa.fv()
});
```

### 示例2：点击事件埋点
```json
{
  "name": "web_click",
  "arguments": {
    "subject": "page",
    "scene": "order",
    "description": "submit",
    "pageRoute": "checkout/payment"
  }
}
```

**生成代码**：
```javascript
// Page click event tracking  
window.sa.track("$WebClick", {
  fileName: "h5_health_page_order_submit",
  fileValue: "checkout_payment"
});
```

### 示例3：弹窗显示埋点
```json
{
  "name": "popup",
  "arguments": {
    "scene": "splash",
    "description": "welcome_guide"
  }
}
```

**生成代码**：
```javascript
// Popup display event tracking
window.sa.track("Popup", {
  fileName: "h5_health_splash_welcome_guide", 
  fileValue: window.sa.fv()
});
```

### 示例4：焦点事件埋点
```json
{
  "name": "focus_related",
  "arguments": {
    "subject": "page",
    "focus": "focus",
    "description": "inputphone"
  }
}
```

**生成代码**：
```javascript
// Page input focus event tracking
window.sa.track("focus_related", {
  fileName: "h5_health_page_focus_inputphone",
  fileValue: window.sa.fv()
});
```

## 📚 提示词资源

MCP服务器提供3个内置提示词资源：

### 1. tracking_prompt
**用途**：主要埋点提示词，包含完整的EVENT TRACKING STANDARD文档指导

### 2. updated_track_method  
**用途**：更新的跟踪方法说明，使用window.sa.track格式

### 3. event_tracking_standard
**用途**：埋点标准概要，包含参数结构和规则说明

## ❓ 常见问题

### Q1：为什么我的fileName都是h5_health开头？
**A**：这是默认的环境和业务参数。如需修改，请在调用时明确指定：
```json
{
  "environment": "wxmp",
  "business": "insurance"
}
```

### Q2：如何自动提取JIRA Key？
**A**：在context参数中包含分支名称，工具会自动提取XXXX-1234格式的JIRA号：
```json
{
  "context": "feature/TASK-5678-add-user-login"
}
```

### Q3：focus_related的description规则是什么？
**A**：必须遵循 `(input|select|search) + 上下文` 的模式：
- ✅ 正确：`inputname`, `selectcity`, `searchproduct`
- ❌ 错误：`name_input`, `select-city`, `search product`

### Q4：fileValue什么时候使用window.sa.fv()？
**A**：当没有提供具体的pageRoute或apiPath时，自动使用window.sa.fv()获取当前路由。

### Q5：如何处理Uniapp项目的路由？
**A**：工具会自动移除"pages/"前缀：
- 输入：`pages/user/profile` 
- 输出：`user_profile`

## 🎯 最佳实践

1. **API埋点完整性**：确保pre/success/failed状态的完整覆盖
2. **命名一致性**：同一功能的埋点保持fileName模式一致
3. **JIRA关联**：建议为每个埋点关联对应的JIRA任务
4. **参数验证**：工具会自动验证参数合法性，请按提示修正错误
5. **环境适配**：不同平台使用对应的environment参数

---

📞 **需要帮助？** 
如有疑问或建议，请参考开发文档或联系技术支持团队。