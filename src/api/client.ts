// API Client — wraps fetch with auth token management
const API_BASE = '/api';

let authToken: string | null = localStorage.getItem('ai-gateway-token');

export function setToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('ai-gateway-token', token);
  } else {
    localStorage.removeItem('ai-gateway-token');
  }
}

export function getToken(): string | null {
  return authToken;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  message?: string;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
  };
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  params?: Record<string, string>
): Promise<ApiResponse<T>> {
  let url = `${API_BASE}${path}`;
  if (params) {
    const search = new URLSearchParams(params).toString();
    if (search) url += `?${search}`;
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    if (res.status === 401) {
      setToken(null);
    }
    throw new Error(json.error || json.message || `请求失败 (${res.status})`);
  }

  return json;
}

export const api = {
  get: <T>(path: string, params?: Record<string, string>) =>
    request<T>('GET', path, undefined, params),
  post: <T>(path: string, body?: unknown) =>
    request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) =>
    request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) =>
    request<T>('PATCH', path, body),
  del: <T>(path: string) =>
    request<T>('DELETE', path),
};

// Auth API
export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthResult {
  token: string;
  user: AuthUser;
}

export async function login(req: LoginRequest): Promise<AuthResult> {
  const res = await api.post<AuthResult>('/auth/login', req);
  if (res.data) {
    setToken(res.data.token);
  }
  return res.data!;
}

export async function register(email: string, password: string, name: string): Promise<AuthResult> {
  const res = await api.post<AuthResult>('/auth/register', { email, password, name });
  if (res.data) {
    setToken(res.data.token);
  }
  return res.data!;
}

export async function getMe(): Promise<AuthUser> {
  const res = await api.get<AuthUser>('/auth/me');
  return res.data!;
}

export function logout() {
  setToken(null);
}

// Dashboard API
export interface DashboardOverview {
  maat: number;
  p99Latency: number;
  totalTokens: number;
  onboardingRate: number;
  errorRate: number;
  gatewayStatus: string;
  providerCount: number;
  modelCount: number;
  uptime: string;
  cost: number;
}

export interface ProviderHealth {
  providerName: string;
  status: string;
  modelsOnline: number;
  modelsTotal: number;
  latency: number | null;
}

export interface MetricsSnapshot {
  p99Latency: number;
  errorRate: number;
  callsPerMinute: number;
  tokensPerMinute: number;
  activeProviders: number;
}

export interface TrendPoint {
  label: string;
  value: number;
  previousValue?: number;
}

export interface AlertItem {
  id: string;
  level: string;
  title: string;
  time: string;
  category: string;
}

export async function fetchDashboardOverview() { return (await api.get<DashboardOverview>('/dashboard/overview')).data!; }
export async function fetchMetrics() { return (await api.get<MetricsSnapshot>('/dashboard/metrics')).data!; }
export async function fetchTrends(days = 7) { return (await api.get<TrendPoint[]>('/dashboard/trends', { days: String(days) })).data!; }
export async function fetchProviderHealth() { return (await api.get<ProviderHealth[]>('/dashboard/health')).data!; }
export async function fetchAlerts() { return (await api.get<AlertItem[]>('/dashboard/alerts')).data!; }

// Provider API
export interface ProviderModel {
  id: string;
  tenantId: string;
  name: string;
  type: string;
  vendor: string;
  status: string;
  apiKeyConfigured: boolean;
  proxyEnabled: boolean;
  endpoint: string;
  models: string[];
  latency: number | null;
  monthlyCost: number;
  createdAt: string;
}

export async function fetchProviders() { return (await api.get<ProviderModel[]>('/providers')).data!; }
export async function createProvider(data: { name: string; vendor: string; type?: string; endpoint: string; apiKey?: string; models?: string[] }) {
  return (await api.post<ProviderModel>('/providers', data)).data!;
}
export async function updateProvider(id: string, updates: Record<string, unknown>) { return (await api.put<null>(`/providers/${id}`, updates)).message; }
export async function toggleProvider(id: string, enabled: boolean) { return (await api.patch<null>(`/providers/${id}/toggle`, { enabled })).message; }

// Model API
export interface ModelItem {
  id: string;
  providerId: string;
  name: string;
  version: string;
  provider: string;
  status: string;
  todayCalls: number;
  avgLatency: number | null;
  contextWindow: string;
  modelType: string;
  pricingInput: number;
  pricingOutput: number;
  pricing: string;
  createdAt: string;
  updatedAt: string;
}

export async function fetchModels(search?: string, status?: string, provider?: string) {
  const params: Record<string, string> = {};
  if (search) params.search = search;
  if (status && status !== 'all') params.status = status;
  if (provider && provider !== 'all') params.provider = provider;
  return (await api.get<ModelItem[]>('/models', params)).data!;
}
export async function createModel(data: { name: string; providerId: string; version?: string; contextWindow?: string; modelType?: string; pricingInput?: number; pricingOutput?: number }) {
  return (await api.post<ModelItem>('/models', data)).data!;
}
export async function fetchModelDetail(id: string) { return (await api.get<ModelItem>(`/models/${id}`)).data!; }

// Cost API
export interface CostOverview {
  monthlyTotal: number;
  budgetUsedPercent: number;
  monthlyBudget: number;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  avgCostPer1kTokens: number;
}

export interface TokenCostItem {
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  percentage: number;
  color: string;
}

export interface DeptCostItem {
  department: string;
  cost: number;
  tokens: number;
  percentage: number;
  color: string;
}

export interface BudgetItem {
  id: string;
  department: string;
  total: number;
  used: number;
  period: string;
}

export async function fetchCostOverview() { return (await api.get<CostOverview>('/cost/overview')).data!; }
export async function fetchTokenCosts() { return (await api.get<TokenCostItem[]>('/cost/token-costs')).data!; }
export async function fetchDeptCosts() { return (await api.get<DeptCostItem[]>('/cost/dept-costs')).data!; }
export async function fetchCostTrends() { return (await api.get<TrendPoint[]>('/cost/trends')).data!; }
export async function fetchBudgets() { return (await api.get<BudgetItem[]>('/cost/budgets')).data!; }

// API Key API
export interface ApiKeyItem {
  id: string;
  name: string;
  keyPrefix: string;
  keyPreview?: string;
  fullKey?: string;
  scope: string;
  modelId: string | null;
  expiresAt: string;
  status: string;
  owner: string;
  model: string;
  createdAt: string;
}

export async function fetchApiKeys() { return (await api.get<ApiKeyItem[]>('/api-keys')).data!; }
export async function createApiKey(data: { name: string; model: string; scope: string; expiry: string }) {
  return (await api.post<ApiKeyItem>('/api-keys', data)).data!;
}
export async function rotateApiKey(id: string) { return (await api.post<{ fullKey: string }>(`/api-keys/${id}/rotate`)).data!; }
export async function revokeApiKey(id: string) { return (await api.del<null>(`/api-keys/${id}`)).message; }

// Organization API
export interface OrgMember {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: string;
  lastActive: string;
}

export interface RolePermission {
  label: string;
  desc: string;
  permissions: string[];
}

export async function fetchOrgMembers() { return (await api.get<OrgMember[]>('/org/members')).data!; }
export async function inviteMember(data: { email: string; role: string; department: string }) { return (await api.post<null>('/org/members', data)).message; }
export async function updateMemberRole(id: string, role: string) { return (await api.put<null>(`/org/members/${id}/role`, { role })).message; }
export async function updateMemberStatus(id: string, status: string) { return (await api.put<null>(`/org/members/${id}/status`, { status })).message; }
export async function removeMember(id: string) { return (await api.del<null>(`/org/members/${id}`)).message; }
export async function fetchPermissions() { return (await api.get<Record<string, RolePermission>>('/org/permissions')).data!; }

// Audit Log API
export interface AuditLogItem {
  id: string;
  eventType: string;
  level: string;
  operator: string;
  description: string;
  ip: string;
  model?: string;
  time: string;
  createdAt: string;
}

export async function fetchAuditLogs(params: Record<string, string>) {
  // Convert page/pageSize to numbers for API but pass as strings
  const res = await api.get<AuditLogItem[]>('/audit/logs', params);
  return {
    data: res.data || [],
    pagination: res.pagination || { page: 1, pageSize: 10, total: 0 },
  };
}
export async function exportAuditLogs(params: Record<string, string>): Promise<string> {
  const search = new URLSearchParams(params).toString();
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`/api/audit/export?${search}`, { headers });
  return res.text();
}

// Routing API
export interface RoutingRule {
  id: string;
  name: string;
  provider: string;
  model: string;
  strategy: string;
  weight?: number;
  fallbackModel?: string;
  timeout: number;
  rateLimit: number;
  enabled: boolean;
}

export async function fetchRoutingRules() { return (await api.get<RoutingRule[]>('/routing')).data!; }
export async function createRoutingRule(data: { name: string; providerId: string; modelId?: string; strategy: string; weight?: number; fallbackModelId?: string; timeout?: number; rateLimit?: number; enabled?: boolean }) {
  return (await api.post<RoutingRule>('/routing', data)).data!;
}

// Settings API
export interface TenantSettings {
  platformName: string;
  defaultLanguage: string;
  timezone: string;
  dataRetention: string;
  theme: string;
  force2FA: boolean;
  autoKeyRotation: boolean;
  ipWhitelist: boolean;
  sensitiveDataDet: boolean;
}

export async function fetchSettings() { return (await api.get<TenantSettings>('/settings')).data!; }
export async function updateSettings(data: Record<string, unknown>) { return (await api.put<null>('/settings', data)).message; }
