// ================================================================
// Shared types between frontend and backend
// ================================================================

export type GatewayStatus = 'online' | 'degraded' | 'offline' | 'processing' | 'paused';
export type LogLevel = 'critical' | 'warning' | 'info';
export type ApiKeyStatus = 'active' | 'expired' | 'revoked';
export type OrgRole = 'admin' | 'manager' | 'developer' | 'viewer';
export type ProviderType = 'openai' | 'anthropic' | 'google' | 'tongyi' | 'wenxin' | 'zhipu';
export type RoutingStrategy = 'weighted' | 'least_connections' | 'random' | 'latency_first';

// ---- Provider ----
export interface Provider {
  id: string;
  tenantId: string;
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
  createdAt: string;
}

// ---- Model ----
export interface Model {
  id: string;
  providerId: string;
  name: string;
  version: string;
  provider: string;
  status: GatewayStatus;
  todayCalls: number;
  avgLatency: number | null;
  contextWindow: string;
  modelType: string;
  pricingInput: number;
  pricingOutput: number;
  createdAt: string;
  updatedAt: string;
}

// ---- API Key ----
export interface ApiKey {
  id: string;
  tenantId: string;
  userId: string;
  name: string;
  keyPrefix: string;
  scope: 'full' | 'read' | 'invoke';
  modelId: string | null;
  expiresAt: string;
  status: ApiKeyStatus;
  createdAt: string;
}

// ---- Call Log (cost tracking) ----
export interface CallLog {
  id: string;
  tenantId: string;
  apiKeyId: string;
  provider: string;
  model: string;
  requestTokens: number;
  responseTokens: number;
  latencyMs: number;
  statusCode: number;
  cost: number;
  createdAt: string;
}

// ---- Audit Log ----
export interface AuditLog {
  id: string;
  tenantId: string;
  eventType: string;
  level: LogLevel;
  operator: string;
  description: string;
  ip: string;
  model?: string;
  createdAt: string;
}

// ---- User ----
export interface User {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  role: OrgRole;
  status: 'active' | 'invited' | 'disabled';
  lastActive: string;
}

// ---- Org Member ----
export interface OrgMember {
  id: string;
  name: string;
  email: string;
  role: OrgRole;
  department: string;
  status: 'active' | 'invited' | 'disabled';
  lastActive: string;
}

// ---- Routing Rule ----
export interface RoutingRule {
  id: string;
  name: string;
  provider: string;
  model: string;
  strategy: RoutingStrategy;
  weight?: number;
  fallbackModel?: string;
  timeout: number;
  rateLimit: number;
  enabled: boolean;
}

// ---- Budget ----
export interface Budget {
  id: string;
  tenantId: string;
  department: string;
  used: number;
  total: number;
  period: string;
}

// ---- Dashboard Overview ----
export interface DashboardOverview {
  maat: number;
  p99Latency: number;
  totalTokens: number;
  onboardingRate: number;
  errorRate: number;
  gatewayStatus: 'running' | 'degraded' | 'down';
  providerCount: number;
  modelCount: number;
  uptime: string;
}

// ---- Cost Overview ----
export interface CostOverview {
  monthlyTotal: number;
  budgetUsedPercent: number;
  monthlyBudget: number;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  avgCostPer1kTokens: number;
}

// ---- Metrics (WebSocket) ----
export interface RealTimeMetrics {
  timestamp: number;
  callsPerMinute: number;
  p50Latency: number;
  p99Latency: number;
  tokensPerMinute: number;
  errorRate: number;
  activeProviders: number;
}

// ---- API Response wrapper ----
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
  };
}
