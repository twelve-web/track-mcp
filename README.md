# 埋点 MCP 工具开发文档

## 项目概述

本项目是一个基于 Model Context Protocol (MCP) 的专业埋点工具，用于自动生成符合企业级埋点标准的跟踪代码。该工具提供 4 个主要功能工具和 3 个提示词资源，每个工具对应不同的事件类型，支持完整的参数验证和代码生成。

### 🎯 核心特性

- ✅ **完整的类型安全**：基于 Zod Schema 的参数验证
- ✅ **标准化输出**：符合 EVENT TRACKING STANDARD 的代码生成
- ✅ **智能默认值**：environment=h5, business=health
- ✅ **JIRA 集成**：支持自动提取和手动指定 JIRA Key
- ✅ **多平台支持**：H5/微信小程序/支付宝小程序/快手小程序/原生应用
- ✅ **灵活路由处理**：支持 Uniapp 路由格式自动转换

## 工具列表

### 1. api_data 工具

- **功能**: 处理 API 调用相关的埋点事件
- **事件类型**: api_data
- **文件名结构**: `[environment]_[business]_[state]_[action]_[description]`
- **文件值**: HTTP 请求 URL 路径，可以使用调用 API 的方法名作为 fileValue 值，但需要将驼峰命名或其他命名方式转换为下划线分隔

### 2. WebClick 工具

- **功能**: 处理页面或弹窗点击事件
- **事件类型**: $WebClick
- **文件名结构**: `[environment]_[business]_[subject]_[scene]_[description]`
- **文件值**: 等于$pageview 事件的文件名，如果点击事件发生在 Dialog/Modal/Popup/Popover 等覆盖层上，则文件值为覆盖层的文件名值

### 3. Popup 工具

- **功能**: 处理弹窗显示事件
- **事件类型**: Popup
- **文件名结构**: `[environment]_[business]_[scene]_[description]`
- **文件值**: 等于$pageview 事件的文件名

### 4. focus_related 工具

- **功能**: 处理元素焦点事件
- **事件类型**: focus_related
- **文件名结构**: `[environment]_[business]_[subject]_[focus]_[description]`
- **文件值**: 等于$pageview 事件的文件名，如果焦点事件发生在 Dialog/Modal/Popup/Popover 等覆盖层上，则文件值为覆盖层的文件名值

## 技术规格

### MCP 服务器架构

```typescript
// 项目结构
mcp-ai-track/
├── src/
│   ├── server.ts          // MCP服务器主文件
│   ├── tools/
│   │   ├── api-data.ts    // api_data工具实现
│   │   ├── web-click.ts   // WebClick工具实现
│   │   ├── popup.ts       // Popup工具实现
│   │   └── focus-related.ts // focus_related工具实现
│   ├── types/
│   │   └── tracking.ts    // 类型定义
│   └── resources/
│       └── prompts.ts     // 统一提示词资源
├── package.json
├── tsconfig.json
└── README.md
```

### 核心依赖

```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "^latest",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0"
  }
}
```

## 参数标准

### 环境参数 (environment)

- `h5`: 普通浏览器或微信浏览器项目
- `wxmp`: 微信小程序
- `alipaymp`: 支付宝小程序
- `ksmp`: 快手小程序
- `app`: 原生应用

### 业务参数 (business)

- `health`: 健康相关项目
- `insurance`: 保险相关项目
- `raisefund`: 筹款相关项目

### 状态参数 (state) - 仅用于 api_data

- `pre`: API 调用前
- `success`: API 调用成功
- `failed`: API 调用失败

### 动作参数 (action) - 仅用于 api_data

- `order`: 触发下单或支付 API 或合同 API
- `login`: 用户登录行为
- `imageupload`: 用户上传资源
- `get`: 获取信息
- `add`: 添加新信息
- `update`: 修改内容
- `delete`: 删除内容

### 场景参数 (scene) - 用于$WebClick 和 Popup

#### $WebClick 场景值:

- `order`: 下单或支付
- `condition`: 协议或政策等
- `banner`: 广告
- `promotion`: 快速入口
- `progress`: 进度中的节点
- `recomm`: 推荐内容
- `tabbar`: 页面底部导航

#### Popup 场景值:

- `splash`: 页面加载后立即显示
- `collection`: 收集用户信息
- `remind`: 需要用户二次确认
- `confirmationmodal`: 中断用户操作路径并引导决策

### 主体参数 (subject)

- `page`: 不在覆盖层上发生
- `pop`: 在覆盖层上发生

### 焦点参数 (focus)

- `focus`: 元素获得焦点
- `blur`: 元素失去焦点

### 描述参数 (description)

#### $WebClick 描述值（固定规范，必须从以下范围选择）:

- `laststep`: 上一步操作
- `nextstep`: 下一步操作
- `continue`: 继续/同意并继续操作
- `submit`: 提交操作
- `receive`: 领取/立即领取/同意并领取
- `confirm`: 确认/同意
- `close`: 关闭某物

#### focus_related 事件描述值（基础类型 + 上下文描述）:

- `input` + 上下文描述: 输入元素焦点事件（例如：`inputname`、`inputphone`）
- `select` + 上下文描述: 选择操作（例如：`selectsex`、`selectcity`）
- `search` + 上下文描述: 搜索操作（例如：`searchuser`、`searchproduct`）

_注意：focus 事件需要根据上下文添加简要描述，所有英文单词小写并连接，避免使用分隔符_

#### api_data 事件描述值（无固定规范，根据上下文确定）:

- **没有确切的值范围**，需要根据上下文抽象或描述 API 的动作
- 通常使用一个或几个词来描述，例如：`phone`、`gominepage`、`userinfo`
- 描述应该反映 API 的具体功能或目的

#### Popup 事件描述值（无固定规范，根据上下文确定）:

- **没有固定的值范围**，需要根据弹窗的具体功能和用途来描述
- 应该简洁明了地表达弹窗的目的和内容

## 统一提示词资源

MCP 服务器将提供一个统一的提示词资源，包含：

- 项目介绍（H5 项目、Uniapp 项目、环境为 h5、业务为 health）
- 项目结构说明
- Track 方法使用说明
- 注意事项
- JIRA Key 格式要求

**重要说明**: 所有提示词内容从`tracking-prompt(1).mdc`文档中原封不动提取，保持英文原文，不做任何翻译或修改。这确保了埋点标准的准确性和一致性。

## 工具参数定义

每个工具都将接受以下基本参数：

```typescript
interface BaseTrackingParams {
  environment: string; // 环境参数（固定：h5）
  business: string; // 业务参数（固定：health）
  jiraKey?: string; // JIRA key（可选，会从git分支名提取）
  context?: string; // 代码上下文（可选）
  extraInfo?: object; // 额外信息对象（可选）
}

interface ApiDataParams extends BaseTrackingParams {
  state: string; // 状态参数（固定规范：pre/success/failed）
  action: string; // 动作参数（固定规范：order/login/imageupload/get/add/update/delete）
  description: string; // 描述参数（无固定规范，根据上下文确定）
  apiPath?: string; // API路径（可选）
}

interface WebClickParams extends BaseTrackingParams {
  subject: string; // 主体参数（固定规范：page/pop）
  scene: string; // 场景参数（固定规范：order/condition/banner/promotion/progress/recomm/tabbar）
  description: string; // 描述参数（固定规范：laststep/nextstep/continue/submit/receive/confirm/close）
  pageRoute?: string; // 页面路由（可选）
}

interface PopupParams extends BaseTrackingParams {
  scene: string; // 场景参数（固定规范：splash/collection/remind/confirmationmodal）
  description: string; // 描述参数（无固定规范，根据上下文确定）
  pageRoute?: string; // 页面路由（可选）
}

interface FocusRelatedParams extends BaseTrackingParams {
  subject: string; // 主体参数（固定规范：page/pop）
  focus: string; // 焦点参数（固定规范：focus/blur）
  description: string; // 描述参数（基础类型+上下文：input*/select*/search*）
  pageRoute?: string; // 页面路由（可选）
}
```

## 输出格式

每个工具将生成符合以下格式的埋点代码：

```javascript
// 示例：$WebClick事件
window.sa.track("$WebClick", {
  jiraKey: "BASESERVER-2411222", // 可选：JIRA 任务号
  fileName: "order_page_close", // 必需：主体/场景/描述
  fileValue: "submit_form", // 可选：当前路由/当前弹窗描述 当前路由使用window.sa.fv()
  extraInfo: {
    // 可选：额外信息对象
    userId: "12345",
    source: "header",
  },
});

// 示例：api_data
window.sa.track("api_data", {
  jiraKey: "BASESERVER-2411222", // 可选：JIRA 任务号
  fileName: "success_order_chance", // 必需：状态/动作/描述
  fileValue: "submit_form", // 可选：当前路由/当前弹窗描述 当前路由使用window.sa.fv()
  extraInfo: {
    // 可选：额外信息对象
    userId: "12345",
    source: "header",
  },
});
// 示例：Popup
window.sa.track("Popup", {
  jiraKey: "BASESERVER-2411222", // 可选：JIRA 任务号
  fileName: "collection_buy", // 必需：场景/描述
  fileValue: "submit_form", // 可选：当前路由/当前弹窗描述 当前路由使用window.sa.fv()
  extraInfo: {
    // 可选：额外信息对象
    userId: "12345",
    source: "header",
  },
});
// 示例：focus_related
window.sa.track("focus_related", {
  jiraKey: "BASESERVER-2411222", // 可选：JIRA 任务号
  fileName: "page_focus_input", // 必需：主体/焦点/描述
  fileValue: "submit_form", // 可选：当前路由/当前弹窗描述 当前路由使用window.sa.fv()
  extraInfo: {
    // 可选：额外信息对象
    userId: "12345",
    source: "header",
  },
});
```

## 开发注意事项

1. **严格遵循标准**:
   - **固定规范参数**：environment、business、state、action、subject、scene、focus 等必须从 track-standard.mdc 中的值范围选择
   - **上下文相关参数**：api_data 和 Popup 的 description 参数需要根据具体上下文确定，无固定枚举值
   - **组合类型参数**：focus_related 的 description 需要基础类型+上下文描述
2. **文件名小写**: fileName 和 fileValue 必须是小写，不能使用驼峰命名
3. **API 事件完整性**: api_data 事件必须在 API 调用前后添加，如果没有 catch 则无需添加"failed"
4. **弹窗事件一致性**: 弹窗相关事件的文件值应该是曝光事件的文件名
5. **路由转换**: Uniapp 项目需要移除路由中的"pages/"前缀
6. **JIRA Key 提取**: 从 git 分支名中提取格式为"XXXX-1234"的 JIRA key
7. **输出格式**: 使用 `window.sa.track()` 方法，支持 extraInfo 额外信息对象

## 📦 快速开始

### 环境要求

- Node.js 18+
- TypeScript 5.0+
- 支持 MCP 协议的客户端

### 安装与启动

```bash
# 克隆项目
git clone <repository-url>
cd mcp-ai-track

# 安装依赖
npm install

# 构建项目
npm run build

# 启动MCP服务器
npm start
# 或直接运行
node dist/server.js
```

### MCP 客户端配置

在支持 MCP 的客户端中添加服务器配置，提供两种方式：

#### 方式一：NPX 安装（推荐）

无需本地构建，直接使用发布的包：

```json
{
  "mcpServers": {
    "mcp-ai-track": {
      "command": "npx",
      "args": ["-y", "mcp-ai-track"]
    }
  }
}
```

#### 方式二：本地构建

适用于开发或自定义需求：

```json
{
  "mcpServers": {
    "mcp-ai-track": {
      "command": "node",
      "args": ["/path/to/mcp-ai-track/dist/server.js"],
      "env": {}
    }
  }
}
```

## 📊 项目状态

### ✅ 已完成功能

- [x] MCP 服务器基础架构
- [x] 4 个埋点工具的完整实现
- [x] 统一提示词资源集成
- [x] 完整的参数验证和错误处理
- [x] TypeScript 类型安全
- [x] Zod Schema 验证
- [x] 代码生成和格式化
- [x] JIRA Key 自动提取
- [x] 多环境和多业务支持

### 🔄 功能特性

- **实时验证**：输入参数即时验证，提供详细错误提示
- **智能生成**：基于参数自动生成标准化埋点代码
- **灵活配置**：支持自定义环境、业务类型和额外信息
- **标准遵循**：严格遵循 EVENT TRACKING STANDARD 规范

## 🧪 使用示例

### 基本用法

```javascript
// 使用 api_data 工具
{
  "name": "api_data",
  "arguments": {
    "state": "pre",
    "action": "get",
    "description": "userinfo"
  }
}

// 生成结果
window.sa.track("api_data", {
  fileName: "h5_health_pre_get_userinfo",
  fileValue: window.sa.fv()
});
```

详细使用方法请参考 **[用户使用指南 →](USER_GUIDE.md)**

## 🛠️ 开发指南

### 项目架构

```
mcp-ai-track/
├── src/
│   ├── server.ts              # MCP 服务器主入口
│   ├── types/tracking.ts      # 类型定义和 Zod Schema
│   ├── resources/prompts.ts   # 统一提示词资源
│   └── tools/                 # 工具实现
│       ├── api-data.ts        # API 数据埋点工具
│       ├── web-click.ts       # 页面点击埋点工具
│       ├── popup.ts           # 弹窗显示埋点工具
│       └── focus-related.ts   # 焦点事件埋点工具
├── dist/                      # 编译输出目录
├── package.json
├── tsconfig.json
├── README.md                  # 开发文档（本文件）
└── USER_GUIDE.md             # 用户使用指南
```

### 添加新工具

1. 在 `src/types/tracking.ts` 中定义新的 Schema 和类型
2. 在 `src/tools/` 中创建工具实现文件
3. 在 `src/server.ts` 中注册新工具
4. 运行 `npm run build` 重新构建

### 调试和测试

```bash
# 开发模式（自动重编译）
npm run dev

# 类型检查
npm run type-check

# 手动测试服务器
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/server.js
```

## 📋 维护说明

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint 配置规则
- 保持 Schema 验证的完整性
- 确保错误处理的友好性

### 版本管理

- 遵循语义化版本规范
- 重大变更需更新文档
- 保持向后兼容性

### 性能优化

- Schema 验证缓存
- 代码生成优化
- 内存使用监控
