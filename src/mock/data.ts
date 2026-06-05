// ================================================================
// AI Gateway Hub — Mock Data (PRD-driven)
// Covers P0-01 through P0-06, with P1 placeholders
// ================================================================

// ---- Enums & Status Types ----
export type GatewayStatus = 'online' | 'degraded' | 'offline' | 'processing' | 'paused';
export type LogLevel = 'critical' | 'warning' | 'info';
export type ApiKeyStatus = 'active' | 'expired' | 'revoked';
export type OrgRole = 'admin' | 'manager' | 'developer' | 'viewer';
export type ProviderType = 'openai' | 'anthropic' | 'google' | 'tongyi' | 'wenxin' | 'zhipu';

// ---- Provider (P0-01, P0-02) ----
export interface ProviderItem {
  id: string;
  name: string;
  type: ProviderType;
  vendor: string;
  status: GatewayStatus;
  apiKeyConfigured: boolean;
  proxyEnabled: boolean;
  endpoint: string;
  models: string[];
  latency: number | null;
  monthlyCost: number;
}

export const mockProviders: ProviderItem[] = [
  {
    id: 'p1', name: 'OpenAI', type: 'openai', vendor: 'OpenAI',
    status: 'online', apiKeyConfigured: true, proxyEnabled: true,
    endpoint: 'https://api.openai.com/v1',
    models: ['GPT-4o', 'GPT-4 Turbo', 'GPT-3.5 Turbo'],
    latency: 32, monthlyCost: 4529,
  },
  {
    id: 'p2', name: 'Anthropic', type: 'anthropic', vendor: 'Anthropic',
    status: 'online', apiKeyConfigured: true, proxyEnabled: true,
    endpoint: 'https://api.anthropic.com/v1',
    models: ['Claude 3.5 Sonnet', 'Claude 3 Haiku'],
    latency: 28, monthlyCost: 3019,
  },
  {
    id: 'p3', name: 'Google AI', type: 'google', vendor: 'Google',
    status: 'degraded', apiKeyConfigured: true, proxyEnabled: true,
    endpoint: 'https://generativelanguage.googleapis.com/v1',
    models: ['Gemini 1.5 Pro', 'Gemini 1.5 Flash'],
    latency: 62, monthlyCost: 1200,
  },
  {
    id: 'p4', name: '通义千问', type: 'tongyi', vendor: '阿里云',
    status: 'online', apiKeyConfigured: true, proxyEnabled: false,
    endpoint: 'https://dashscope.aliyuncs.com/api/v1',
    models: ['Qwen-Max', 'Qwen-Plus', 'Qwen-Turbo'],
    latency: 18, monthlyCost: 2800,
  },
  {
    id: 'p5', name: '文心一言', type: 'wenxin', vendor: '百度',
    status: 'online', apiKeyConfigured: true, proxyEnabled: false,
    endpoint: 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1',
    models: ['ERNIE 4.0', 'ERNIE 3.5'],
    latency: 22, monthlyCost: 1500,
  },
  {
    id: 'p6', name: '智谱 AI', type: 'zhipu', vendor: '智谱华章',
    status: 'processing', apiKeyConfigured: false, proxyEnabled: false,
    endpoint: 'https://open.bigmodel.cn/api/paas/v4',
    models: ['GLM-4', 'GLM-4V'],
    latency: null, monthlyCost: 0,
  },
];

// ---- Model (P0-01) ----
export interface ModelItem {
  id: string;
  name: string;
  version: string;
  provider: string;
  providerId: string;
  status: GatewayStatus;
  todayCalls: number;
  avgLatency: number | null;
  contextWindow: string;
  modelType: string;
  pricing: string;
  createdAt: string;
  updatedAt: string;
}

export const mockModels: ModelItem[] = [
  { id: '1', name: 'GPT-4o', version: 'v1.2.0', provider: 'OpenAI', providerId: 'p1', status: 'online', todayCalls: 12450, avgLatency: 32, contextWindow: '128K tokens', modelType: '多模态大语言模型', pricing: '$5/1M input · $15/1M output', createdAt: '2025-03-15 10:30:00', updatedAt: '2025-07-01 14:22:00' },
  { id: '2', name: 'Claude 3.5 Sonnet', version: 'v2.0.1', provider: 'Anthropic', providerId: 'p2', status: 'online', todayCalls: 8920, avgLatency: 28, contextWindow: '200K tokens', modelType: '大语言模型', pricing: '$3/1M input · $15/1M output', createdAt: '2025-02-20 09:00:00', updatedAt: '2025-06-28 11:00:00' },
  { id: '3', name: 'Gemini 1.5 Pro', version: 'v1.0.3', provider: 'Google', providerId: 'p3', status: 'degraded', todayCalls: 5100, avgLatency: 62, contextWindow: '1M tokens', modelType: '多模态大语言模型', pricing: '$3.5/1M input · $10.5/1M output', createdAt: '2025-04-10 08:00:00', updatedAt: '2025-07-05 16:30:00' },
  { id: '4', name: 'GPT-4 Turbo', version: 'v1.1.2', provider: 'OpenAI', providerId: 'p1', status: 'online', todayCalls: 6780, avgLatency: 45, contextWindow: '128K tokens', modelType: '大语言模型', pricing: '$10/1M input · $30/1M output', createdAt: '2025-01-15 14:00:00', updatedAt: '2025-05-20 10:00:00' },
  { id: '5', name: 'Claude 3 Haiku', version: 'v1.0.0', provider: 'Anthropic', providerId: 'p2', status: 'online', todayCalls: 3450, avgLatency: 18, contextWindow: '200K tokens', modelType: '轻量大语言模型', pricing: '$0.25/1M input · $1.25/1M output', createdAt: '2025-03-01 11:00:00', updatedAt: '2025-03-01 11:00:00' },
  { id: '6', name: 'Llama 3 70B', version: 'v0.9.1', provider: 'Meta', providerId: 'p2', status: 'offline', todayCalls: 0, avgLatency: null, contextWindow: '8K tokens', modelType: '开源大语言模型', pricing: '免费（自托管）', createdAt: '2025-05-01 13:00:00', updatedAt: '2025-07-09 08:00:00' },
  { id: '7', name: 'Mistral Large', version: 'v2.1.0', provider: 'Mistral', providerId: 'p3', status: 'processing', todayCalls: 1230, avgLatency: null, contextWindow: '32K tokens', modelType: '大语言模型', pricing: '$4/1M input · $12/1M output', createdAt: '2025-04-22 10:00:00', updatedAt: '2025-07-09 09:30:00' },
  { id: '8', name: 'Qwen-Max', version: 'v1.0.0', provider: '阿里云', providerId: 'p4', status: 'paused', todayCalls: 0, avgLatency: null, contextWindow: '32K tokens', modelType: '大语言模型', pricing: '¥0.02/1K tokens', createdAt: '2025-06-01 09:00:00', updatedAt: '2025-07-08 17:00:00' },
];

// ---- Organization (P0-05) ----
export interface OrgMember {
  id: string;
  name: string;
  email: string;
  role: OrgRole;
  department: string;
  status: 'active' | 'invited' | 'disabled';
  lastActive: string;
}

export const mockMembers: OrgMember[] = [
  { id: 'm1', name: '张伟', email: 'zhangwei@corp.com', role: 'admin', department: '技术部', status: 'active', lastActive: '2025-07-09 14:32' },
  { id: 'm2', name: '李明', email: 'liming@corp.com', role: 'manager', department: '技术部', status: 'active', lastActive: '2025-07-09 13:55' },
  { id: 'm3', name: '陈雨', email: 'chenyu@corp.com', role: 'developer', department: '研发部', status: 'active', lastActive: '2025-07-09 13:40' },
  { id: 'm4', name: '王芳', email: 'wangfang@corp.com', role: 'developer', department: '研发部', status: 'active', lastActive: '2025-07-09 11:20' },
  { id: 'm5', name: '刘洋', email: 'liuyang@corp.com', role: 'viewer', department: '产品部', status: 'active', lastActive: '2025-07-08 17:00' },
  { id: 'm6', name: '赵敏', email: 'zhaomin@corp.com', role: 'manager', department: '产品部', status: 'invited', lastActive: '—' },
  { id: 'm7', name: '孙浩', email: 'sunhao@corp.com', role: 'developer', department: '数据部', status: 'disabled', lastActive: '2025-06-15 09:00' },
];

export const rolePermissions = {
  admin: { label: '管理员', desc: '完全访问权限', permissions: ['管理 Provider', '管理模型', '管理 API Key', '管理组织成员', '查看成本', '查看审计日志', '修改系统设置'] },
  manager: { label: '管理者', desc: '管理与查看权限', permissions: ['管理模型', '管理 API Key', '查看成本', '查看审计日志', '修改部分设置'] },
  developer: { label: '开发者', desc: '开发与调用权限', permissions: ['调用 API', '管理自己的 API Key', '查看成本（本部门）'] },
  viewer: { label: '观察者', desc: '只读权限', permissions: ['查看 Dashboard', '查看成本', '查看审计日志'] },
};

// ---- API Key (P0-05) ----
export interface ApiKeyItem {
  id: string;
  name: string;
  keyPreview: string;
  fullKey: string;
  createdAt: string;
  expiresAt: string;
  status: ApiKeyStatus;
  model: string;
  owner: string;
  scope: 'full' | 'read' | 'invoke';
}

export const mockApiKeys: ApiKeyItem[] = [
  { id: '1', name: '生产环境主 Key', keyPreview: 'sk-proj-a8f3...k2m9', fullKey: 'sk-proj-a8f3b2c1d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4i5j6k7l8m9', createdAt: '2025-03-15', expiresAt: '2026-03-15', status: 'active', model: '全部模型', owner: '张伟', scope: 'full' },
  { id: '2', name: 'GPT-4o 专用 Key', keyPreview: 'sk-gpt4-d7e2...m5n8', fullKey: 'sk-gpt4-d7e2f8g3h1i4j5k6l7m8n9o0p1q2r3s4t5u6v7w8x9y0z1a2b3c4d5e6f7g8h9i0j1k2l3m4n5', createdAt: '2025-05-01', expiresAt: '2026-05-01', status: 'active', model: 'GPT-4o', owner: '李明', scope: 'full' },
  { id: '3', name: '测试环境 Key', keyPreview: 'sk-test-b2c7...p4n1', fullKey: 'sk-test-b2c7d8e9f0g1h2i3j4k5l6m7n8o9p0q1r2s3t4u5v6w7x8y9z0a1b2c3d4e5f6g7h8i9j0', createdAt: '2025-04-20', expiresAt: '2025-10-20', status: 'active', model: '全部模型', owner: '陈雨', scope: 'read' },
  { id: '4', name: '旧版集成 Key', keyPreview: 'sk-old-c9d2...q8r3', fullKey: 'sk-old-c9d2e3f4g5h6i7j8k9l0m1n2o3p4q5r6s7t8u9v0w1x2y3z4a5b6c7d8e9f0g1h2i3j4k5l6', createdAt: '2024-11-10', expiresAt: '2025-05-10', status: 'expired', model: 'GPT-4 Turbo', owner: '张伟', scope: 'invoke' },
  { id: '5', name: '已吊销 Key', keyPreview: 'sk-rev-e1f4...s6t7', fullKey: 'sk-rev-e1f4g5h6i7j8k9l0m1n2o3p4q5r6s7t8u9v0w1x2y3z4a5b6c7d8e9f0g1h2i3j4k5l6m7n8', createdAt: '2024-09-01', expiresAt: '—', status: 'revoked', model: 'Claude 3 Haiku', owner: '孙浩', scope: 'invoke' },
];

// ---- Audit Log (P0-06) ----
export interface AuditLogItem {
  id: string;
  time: string;
  eventType: 'API 调用' | '配置变更' | '认证事件' | '数据访问' | '权限变更' | 'Provider 操作';
  level: LogLevel;
  operator: string;
  description: string;
  ip: string;
  model?: string;
}

export const mockAuditLogs: AuditLogItem[] = [
  { id: '1', time: '2025-07-09 14:32:18', eventType: '配置变更', level: 'warning', operator: 'zhangwei@corp.com', description: '修改 GPT-4o 路由策略：超时从 30s 调整为 45s', ip: '10.0.1.42', model: 'GPT-4o' },
  { id: '2', time: '2025-07-09 14:28:05', eventType: '认证事件', level: 'critical', operator: 'unknown@ext.com', description: '连续 5 次认证失败，IP 已被临时封禁', ip: '203.0.113.42' },
  { id: '3', time: '2025-07-09 13:55:42', eventType: 'API 调用', level: 'info', operator: 'liming@corp.com', description: '通过 API Key sk-proj-a8f3 调用 Claude 3.5 Sonnet — 消耗 12,450 tokens', ip: '10.0.2.88', model: 'Claude 3.5 Sonnet' },
  { id: '4', time: '2025-07-09 13:40:11', eventType: '数据访问', level: 'info', operator: 'chenyu@corp.com', description: '导出 6 月份成本报告 (PDF)', ip: '10.0.1.15' },
  { id: '5', time: '2025-07-09 12:15:33', eventType: '权限变更', level: 'info', operator: 'admin@corp.com', description: '新增 API Key：GPT-4o 专用 Key，权限范围：Full Access', ip: '10.0.0.1' },
  { id: '6', time: '2025-07-09 11:02:08', eventType: 'API 调用', level: 'warning', operator: 'system', description: 'Llama 3 70B 调用超时，触发故障转移至 GPT-4 Turbo', ip: '10.0.0.5', model: 'Llama 3 70B' },
  { id: '7', time: '2025-07-09 09:30:00', eventType: 'Provider 操作', level: 'info', operator: 'admin@corp.com', description: 'Mistral Large 模型版本更新至 v2.1.0', ip: '10.0.0.1', model: 'Mistral Large' },
  { id: '8', time: '2025-07-09 08:15:00', eventType: '认证事件', level: 'warning', operator: 'wangfang@corp.com', description: 'API Key 即将过期提醒（30天内），Key: sk-test-b2c7', ip: '10.0.1.20' },
];

// ---- Alerts (P0-03) ----
export interface AlertItem {
  id: string;
  level: LogLevel;
  title: string;
  time: string;
  category: 'model' | 'cost' | 'security' | 'system';
}

export const mockAlerts: AlertItem[] = [
  { id: '1', level: 'critical', title: 'Llama 3 70B 节点全部离线 — 已触发故障转移', time: '5 分钟前', category: 'model' },
  { id: '2', level: 'warning', title: 'Gemini 1.5 Pro P99 延迟超过阈值（62ms > 50ms）', time: '23 分钟前', category: 'model' },
  { id: '3', level: 'warning', title: '研发部门 API 调用预算已达 85%', time: '1 小时前', category: 'cost' },
  { id: '4', level: 'info', title: 'Mistral Large 模型版本更新至 v2.1.0', time: '3 小时前', category: 'system' },
  { id: '5', level: 'warning', title: '检测到敏感数据泄露风险：Key sk-old-c9d2 请求包含疑似 API Key', time: '4 小时前', category: 'security' },
];

// ---- Provider Health (for Dashboard) ----
export interface ProviderHealthItem {
  providerName: string;
  status: GatewayStatus;
  modelsOnline: number;
  modelsTotal: number;
  latency: number | null;
}

export const mockProviderHealth: ProviderHealthItem[] = [
  { providerName: 'OpenAI', status: 'online', modelsOnline: 2, modelsTotal: 2, latency: 38 },
  { providerName: 'Anthropic', status: 'online', modelsOnline: 2, modelsTotal: 2, latency: 23 },
  { providerName: 'Google AI', status: 'degraded', modelsOnline: 1, modelsTotal: 2, latency: 62 },
  { providerName: '通义千问', status: 'online', modelsOnline: 3, modelsTotal: 3, latency: 18 },
  { providerName: '文心一言', status: 'online', modelsOnline: 2, modelsTotal: 2, latency: 22 },
  { providerName: '智谱 AI', status: 'processing', modelsOnline: 0, modelsTotal: 2, latency: null },
];

// ---- Token Cost (P0-04) ----
export interface TokenCostItem {
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  percentage: number;
  color: string;
}

export const mockTokenCosts: TokenCostItem[] = [
  { model: 'GPT-4o', inputTokens: 2500000, outputTokens: 800000, totalTokens: 3300000, cost: 4529, percentage: 36, color: '#0066FF' },
  { model: 'Claude 3.5 Sonnet', inputTokens: 4200000, outputTokens: 600000, totalTokens: 4800000, cost: 3019, percentage: 24, color: '#5B5FC7' },
  { model: 'GPT-4 Turbo', inputTokens: 600000, outputTokens: 200000, totalTokens: 800000, cost: 2516, percentage: 20, color: '#0D9F6E' },
  { model: 'Gemini 1.5 Pro', inputTokens: 1800000, outputTokens: 400000, totalTokens: 2200000, cost: 1200, percentage: 10, color: '#F59E0B' },
  { model: '其他模型', inputTokens: 1500000, outputTokens: 300000, totalTokens: 1800000, cost: 1316, percentage: 10, color: '#8B5CF6' },
];

// ---- Department Cost (P0-04) ----
export interface DeptCostItem {
  department: string;
  cost: number;
  tokens: number;
  percentage: number;
  color: string;
}

export const mockDeptCosts: DeptCostItem[] = [
  { department: '研发部', cost: 7800, tokens: 8200000, percentage: 62, color: '#0066FF' },
  { department: '产品部', cost: 3200, tokens: 3500000, percentage: 25, color: '#5B5FC7' },
  { department: '数据部', cost: 1580, tokens: 1600000, percentage: 13, color: '#0D9F6E' },
];

// ---- Budget (P1-01) ----
export interface BudgetItem {
  department: string;
  used: number;
  total: number;
  period: string;
}

export const mockBudgets: BudgetItem[] = [
  { department: '研发部门', used: 7800, total: 9200, period: '2025年7月' },
  { department: '产品部门', used: 3200, total: 6000, period: '2025年7月' },
  { department: '数据分析部门', used: 1580, total: 3300, period: '2025年7月' },
];

// ---- Routing Rules ----
export interface RoutingRule {
  id: string;
  name: string;
  provider: string;
  model: string;
  strategy: 'weighted' | 'least_connections' | 'random' | 'latency_first';
  weight?: number;
  fallbackModel?: string;
  timeout: number;
  rateLimit: number;
  enabled: boolean;
}

export const mockRoutingRules: RoutingRule[] = [
  { id: 'r1', name: 'GPT-4o 主路由', provider: 'OpenAI', model: 'GPT-4o', strategy: 'weighted', weight: 100, fallbackModel: 'GPT-4 Turbo', timeout: 45, rateLimit: 100, enabled: true },
  { id: 'r2', name: 'Claude 负载均衡', provider: 'Anthropic', model: 'Claude 3.5 Sonnet', strategy: 'least_connections', fallbackModel: 'Claude 3 Haiku', timeout: 30, rateLimit: 200, enabled: true },
  { id: 'r3', name: 'Gemini 降级策略', provider: 'Google AI', model: 'Gemini 1.5 Pro', strategy: 'latency_first', fallbackModel: 'Gemini 1.5 Flash', timeout: 60, rateLimit: 50, enabled: true },
];
