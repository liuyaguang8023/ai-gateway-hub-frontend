# AI Gateway Hub — Frontend

企业级 AI 模型网关管理平台前端，提供多模型提供商管理、成本控制、审计日志、API Key 管理等核心功能。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | React 19 + TypeScript |
| 构建 | Vite 8 |
| UI | Ant Design 5 + Ant Design Pro Components |
| 路由 | React Router v7 |
| 图表 | 自研 SVG 图表组件 |
| 主题 | 亮色 / 暗色双主题 |

## 功能模块

| 模块 | 路由 | 说明 |
|------|------|------|
| Dashboard | `/dashboard` | 网关总览：吞吐量、延迟、Token 消耗、错误率、提供商健康状态 |
| Provider 配置 | `/providers` | 管理 AI 模型提供商（OpenAI、Azure 等）的连接信息 |
| 模型管理 | `/models` | 模型列表与详情，支持按状态/提供商筛选 |
| 路由策略 | `/routing` | 配置模型路由规则（权重轮询、故障转移） |
| 成本中心 | `/cost-center` | Token 消耗与成本分析，支持按模型/部门维度 |
| 预算管理 | `/budget` | 部门级预算设置与使用率监控 |
| 部门报表 | `/reports` | 分部门使用统计 |
| API Key | `/api-keys` | API Key 创建、轮换、吊销 |
| 审计日志 | `/audit-log` | 操作审计记录，支持导出 CSV |
| 合规策略 | `/compliance` | 敏感数据检测与合规策略 |
| 组织管理 | `/organization` | 成员管理与角色权限配置 |
| 系统设置 | `/settings` | 平台名称、时区、数据保留、安全策略 |

## 项目结构

```
ai-gateway-hub-frontend/
├── public/
├── shared/               # 共享 TypeScript 类型定义
├── src/
│   ├── api/              # API 客户端 & 认证上下文
│   ├── components/       # 通用 UI 组件（图表、状态徽章等）
│   ├── config/           # 路由配置
│   ├── layouts/          # 主布局（侧边栏 + 顶栏）
│   ├── mock/             # 开发用 Mock 数据
│   ├── pages/            # 15 个业务页面
│   └── theme/            # 亮色/暗色主题 & 全局样式
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

开发模式下，Vite 自动将 `/api`、`/v1`、`/ws` 请求代理到 `http://localhost:8080`（后端服务）。

## 环境要求

- Node.js >= 18
- npm >= 9
