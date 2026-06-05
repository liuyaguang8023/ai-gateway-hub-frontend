import { useState, useEffect } from 'react';
import { Card, Button, Select, Tag, Spin, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import {
  PlusOutlined,
  KeyOutlined,
  AuditOutlined,
  DollarOutlined,
  CloudServerOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import Sparkline from '../../components/Sparkline';
import LineChart from '../../components/LineChart';
import {
  fetchDashboardOverview,
  fetchProviderHealth,
  fetchAlerts,
  fetchTrends,
} from '../../api/client';
import type {
  DashboardOverview,
  ProviderHealth,
  AlertItem,
  TrendPoint,
} from '../../api/client';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [providerHealth, setProviderHealth] = useState<ProviderHealth[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [providerFilter, setProviderFilter] = useState<string>('all');
  const [trendDays, setTrendDays] = useState(7);

  const loadData = (days: number) => {
    Promise.all([
      fetchDashboardOverview(),
      fetchProviderHealth(),
      fetchAlerts(),
      fetchTrends(days),
    ])
      .then(([ov, health, alertData, trendData]) => {
        setOverview(ov);
        setProviderHealth(health);
        setAlerts(alertData);
        setTrends(trendData);
      })
      .catch((err) => message.error('加载仪表盘数据失败: ' + err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData(trendDays);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleExport = () => {
    if (!overview) return;
    const report = {
      exportTime: new Date().toISOString(),
      overview,
      providerHealth,
      alerts,
      trends,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('报告已导出');
  };

  const handleTimeRangeChange = (days: number) => {
    setTrendDays(days);
    setLoading(true);
    fetchTrends(days)
      .then(setTrends)
      .catch((err) => message.error('加载趋势数据失败: ' + err.message))
      .finally(() => setLoading(false));
  };

  const quickActions = [
    { icon: <CloudServerOutlined />, label: '配置 Provider', path: '/providers' },
    { icon: <PlusOutlined />, label: '添加模型', path: '/models' },
    { icon: <KeyOutlined />, label: '创建 API Key', path: '/api-keys' },
    { icon: <AuditOutlined />, label: '查看审计日志', path: '/audit-log' },
    { icon: <DollarOutlined />, label: '查看成本概览', path: '/cost-center' },
    { icon: <SafetyCertificateOutlined />, label: '组织与成员', path: '/organization' },
  ];

  const apiTrendData = trends.map((t) => t.value);
  const apiTrendLabels = trends.map((t) => t.label);
  const apiRefData = trends.map((t) => t.previousValue ?? 0);

  const totalTokensDisplay =
    overview && overview.totalTokens >= 1e6
      ? (overview.totalTokens / 1e6).toFixed(1) + 'M'
      : overview
        ? overview.totalTokens.toLocaleString()
        : '0';

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>工作台</h1>
          <div className="page-desc">全局概览与核心指标监控 (P0-03)</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Select value={providerFilter} onChange={setProviderFilter} style={{ width: 140 }}>
            <Select.Option value="all">全部 Provider</Select.Option>
            <Select.Option value="openai">OpenAI</Select.Option>
            <Select.Option value="anthropic">Anthropic</Select.Option>
            <Select.Option value="google">Google AI</Select.Option>
            <Select.Option value="tongyi">通义千问</Select.Option>
          </Select>
          <Button onClick={handleExport}>导出报告</Button>
        </div>
      </div>

      {/* Gateway Status Bar */}
      <Card style={{ marginBottom: 16 }} bodyStyle={{ padding: '12px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className={`gateway-status-dot ${overview?.gatewayStatus === 'running' ? 'online' : 'offline'}`} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>
              网关状态：{overview?.gatewayStatus === 'running' ? '运行中' : overview?.gatewayStatus ?? '未知'}
            </span>
            <Tag color="green">P99 附加延迟 {overview?.p99Latency ?? '—'}ms</Tag>
            <Tag color="blue">{overview?.providerCount ?? 0} 个 Provider</Tag>
            <Tag color="purple">{overview?.modelCount ?? 0} 个模型</Tag>
          </div>
          <div style={{ fontSize: 13, color: '#6B7280', fontFamily: '"JetBrains Mono", monospace' }}>
            最近更新: 2025-07-09 14:32:18 · 运行时间 {overview?.uptime ?? '99.9%'}
          </div>
        </div>
      </Card>

      {/* KPI Cards — 5-column for P0 metrics */}
      <div className="kpi-row-5">
        <StatCard label="MAAT（月活租户）" value={overview?.maat ?? 0} trend={{ direction: 'up', percent: '2.3%' }} target="目标: ≥ 500" accentColor="primary">
          <Sparkline data={[28, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6]} width={150} height={28} color="#0066FF" />
        </StatCard>

        <StatCard label="P99 延迟" value={overview?.p99Latency ?? 0} unit="ms" trend={{ direction: 'down', percent: '8.2%' }} target="目标: < 50ms" accentColor="success">
          <Sparkline data={[22, 24, 19, 22, 18, 16, 14, 12, 11, 10, 8]} width={150} height={28} color="#0D9F6E" />
        </StatCard>

        <StatCard label="Token 消耗" value={totalTokensDisplay} trend={{ direction: 'up', percent: '5.8%' }} target="本月累计" accentColor="secondary">
          <Sparkline data={[13, 11, 15, 14, 16, 18, 17]} width={150} height={28} color="#5B5FC7" />
        </StatCard>

        <StatCard label="Onboarding 率" value={overview?.onboardingRate ?? 0} unit="%" trend={{ direction: 'up', percent: '5.1%' }} target="目标: ≥ 70%" accentColor="primary" />

        <StatCard label="错误率" value={overview?.errorRate ?? 0} unit="%" trend={{ direction: 'down', percent: '1.5%' }} target="目标: < 0.5%" accentColor="warning">
          <Sparkline data={[3, 2, 1, 2, 1, 1, 2]} width={150} height={28} color="#D97706" />
        </StatCard>
      </div>

      {/* Charts */}
      <div className="chart-grid">
        <Card
          title="API 调用趋势"
          extra={
            <Button.Group size="small">
              <Button type={trendDays === 7 ? 'primary' : 'text'} size="small" onClick={() => handleTimeRangeChange(7)}>7天</Button>
              <Button type={trendDays === 30 ? 'primary' : 'text'} size="small" onClick={() => handleTimeRangeChange(30)}>30天</Button>
              <Button type={trendDays === 90 ? 'primary' : 'text'} size="small" onClick={() => handleTimeRangeChange(90)}>90天</Button>
            </Button.Group>
          }
        >
          <div style={{ height: 220 }}>
            <LineChart
              data={apiTrendData.length > 0 ? apiTrendData : [28000, 32000, 35000, 38000, 40000, 42180, 41000]}
              labels={apiTrendLabels.length > 0 ? apiTrendLabels : ['周一', '周二', '周三', '周四', '周五', '周六', '周日']}
              referenceData={apiRefData.length > 0 ? apiRefData : [25000, 28000, 30000, 32000, 34000, 36000, 38000]}
              highlightIndex={5}
            />
          </div>
        </Card>

        {/* Provider Health */}
        <Card title="Provider 健康状态" extra={<Button type="text" size="small" onClick={() => navigate('/providers')}>查看全部</Button>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {providerHealth.map((p) => (
              <div key={p.providerName} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                <div>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{p.providerName}</span>
                  <span style={{ fontSize: 12, color: '#6B7280', marginLeft: 8 }}>
                    {p.modelsOnline}/{p.modelsTotal} 模型在线
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {p.latency && (
                    <span style={{ fontSize: 12, fontFamily: '"JetBrains Mono", monospace', color: '#6B7280' }}>
                      {p.latency}ms
                    </span>
                  )}
                  <StatusBadge status={p.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Token Consumption Trend — full width */}
      <div style={{ marginBottom: 16 }}>
        <Card title="Token 消耗趋势">
          <div style={{ height: 200 }}>
            <LineChart
              data={apiTrendData.length > 0 ? apiTrendData : [1800000, 2200000, 2500000, 2800000, 3100000, 3500000, 3300000]}
              labels={apiTrendLabels.length > 0 ? apiTrendLabels : ['周一', '周二', '周三', '周四', '周五', '周六', '周日']}
              yLabels={['0', '1M', '2M', '3M', '4M']}
              color="#5B5FC7"
              areaColor="#5B5FC7"
              highlightIndex={5}
            />
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="dashboard-bottom">
        <Card
          title="近期告警"
          extra={
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 18, height: 18, borderRadius: 10, background: '#DC2626', color: '#fff', fontSize: 11, fontWeight: 600, padding: '0 5px' }}>{alerts.length}</span>
              <Button type="text" size="small" onClick={() => navigate('/audit-log')}>查看全部</Button>
            </div>
          }
        >
          {alerts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#6B7280', fontSize: 14 }}>暂无告警 🎉</div>
          ) : alerts.map((alert) => (
            <div key={alert.id} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid #F0F1F5' }}>
              <span className={`alert-dot alert-dot-${alert.level}`} style={{ marginTop: 6 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <span style={{ fontSize: 11, fontWeight: 500, padding: '0 6px', borderRadius: 4, background: alert.category === 'model' ? '#EBF2FE' : alert.category === 'cost' ? '#FEF3E2' : alert.category === 'security' ? '#FEF0F0' : '#F0F1F5', color: alert.category === 'model' ? '#2563EB' : alert.category === 'cost' ? '#D97706' : alert.category === 'security' ? '#DC2626' : '#6B7280' }}>
                    {alert.category === 'model' ? '模型' : alert.category === 'cost' ? '成本' : alert.category === 'security' ? '安全' : '系统'}
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.5 }}>{alert.title}</div>
                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
                  {alert.time} · {alert.level === 'critical' ? '严重' : alert.level === 'warning' ? '告警' : '信息'}
                </div>
              </div>
            </div>
          ))}
        </Card>

        <Card title="快捷操作">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {quickActions.map((action) => (
              <div key={action.label} onClick={() => navigate(action.path)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, border: '1px solid #F0F1F5', borderRadius: 6, cursor: 'pointer', transition: 'all 150ms' }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0066FF'; e.currentTarget.style.background = '#E6F0FF'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#F0F1F5'; e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{ width: 32, height: 32, borderRadius: 6, background: '#E6F0FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0066FF', flexShrink: 0 }}>
                  {action.icon}
                </div>
                <span style={{ fontSize: 13 }}>{action.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
