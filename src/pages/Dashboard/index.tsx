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
import BarChart from '../../components/BarChart';
import DonutChart from '../../components/DonutChart';
import ProgressBar from '../../components/ProgressBar';
import {
  fetchDashboardOverview,
  fetchProviderHealth,
  fetchAlerts,
  fetchTrends,
  fetchCostOverview,
  fetchTokenCosts,
} from '../../api/client';
import type {
  DashboardOverview,
  ProviderHealth,
  AlertItem,
  TrendPoint,
  CostOverview,
} from '../../api/client';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [costOverview, setCostOverview] = useState<CostOverview | null>(null);
  const [providerHealth, setProviderHealth] = useState<ProviderHealth[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [providerFilter, setProviderFilter] = useState<string>('all');
  const [trendDays, setTrendDays] = useState(7);
  const [costTrends, setCostTrends] = useState<{ label: string; value: number }[]>([]);

  const loadData = (days: number) => {
    Promise.all([
      fetchDashboardOverview(),
      fetchCostOverview(),
      fetchProviderHealth(),
      fetchAlerts(),
      fetchTrends(days),
    ])
      .then(([ov, costOv, health, alertData, trendData]) => {
        setOverview(ov);
        setCostOverview(costOv);
        setProviderHealth(health);
        setAlerts(alertData);
        setTrends(trendData);
      })
      .catch((err) => message.error('加载仪表盘数据失败: ' + err.message))
      .finally(() => setLoading(false));
  };

  // Fetch cost trends for bar chart
  useEffect(() => {
    fetchTokenCosts().then((items) => {
      const chartData = items.slice(0, 8).map((item) => ({
        label: item.model,
        value: item.cost,
      }));
      setCostTrends(chartData);
    }).catch(() => {});
  }, []);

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

  const fmt = (val: number | undefined | null): string => {
    if (val === undefined || val === null) return '0.00';
    return val.toFixed(2);
  };

  const totalTokensDisplay =
    overview && overview.totalTokens >= 1e6
      ? (overview.totalTokens / 1e6).toFixed(2) + 'M'
      : overview
        ? overview.totalTokens.toFixed(2)
        : '0.00';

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
            <Tag color="green">P99 附加延迟 {fmt(overview?.p99Latency)}ms</Tag>
            <Tag color="blue">{overview?.providerCount ?? 0} 个 Provider</Tag>
            <Tag color="purple">{overview?.modelCount ?? 0} 个模型</Tag>
          </div>
          <div style={{ fontSize: 13, color: '#6B7280', fontFamily: '"JetBrains Mono", monospace' }}>
            最近更新: 2025-07-09 14:32:18 · 运行时间 {overview?.uptime ?? '99.9%'}
          </div>
        </div>
      </Card>

      {/* KPI Cards — 3×2 grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
        <StatCard label="MAAT（月活租户）" value={fmt(overview?.maat)} trend={{ direction: 'up', percent: '2.30%' }} target="目标: ≥ 500.00" accentColor="primary">
          <Sparkline data={[28, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6]} width={150} height={28} color="#0066FF" />
        </StatCard>

        <StatCard label="P99 延迟" value={fmt(overview?.p99Latency)} unit="ms" trend={{ direction: 'down', percent: '8.20%' }} target="目标: < 50.00ms" accentColor="success">
          <Sparkline data={[22, 24, 19, 22, 18, 16, 14, 12, 11, 10, 8]} width={150} height={28} color="#0D9F6E" />
        </StatCard>

        <StatCard label="Token 消耗" value={totalTokensDisplay} trend={{ direction: 'up', percent: '5.80%' }} target="本月累计" accentColor="secondary">
          <Sparkline data={[13, 11, 15, 14, 16, 18, 17]} width={150} height={28} color="#5B5FC7" />
        </StatCard>

        <StatCard label="Onboarding 率" value={fmt(overview?.onboardingRate)} unit="%" trend={{ direction: 'up', percent: '5.10%' }} target="目标: ≥ 70.00%" accentColor="primary" />

        <StatCard label="错误率" value={fmt(overview?.errorRate)} unit="%" trend={{ direction: 'down', percent: '1.50%' }} target="目标: < 0.50%" accentColor="warning">
          <Sparkline data={[3, 2, 1, 2, 1, 1, 2]} width={150} height={28} color="#D97706" />
        </StatCard>

        {/* Cost health KPI */}
        <StatCard
          label="预算健康"
          value={fmt(costOverview?.budgetUsedPercent)}
          unit="%"
          trend={{
            direction: (costOverview?.budgetUsedPercent ?? 0) > 80 ? 'up' : 'down',
            percent: `${Math.abs((costOverview?.budgetUsedPercent ?? 68) - 68).toFixed(2)}%`,
          }}
          target={`月度预算: ¥${(costOverview?.monthlyBudget ?? 18500).toFixed(2)}`}
          accentColor={(costOverview?.budgetUsedPercent ?? 0) > 80 ? 'warning' : 'primary'}
        >
          <ProgressBar
            percent={costOverview?.budgetUsedPercent ?? 68}
            color={(costOverview?.budgetUsedPercent ?? 68) > 80 ? '#DC2626' : (costOverview?.budgetUsedPercent ?? 68) > 60 ? '#D97706' : '#0066FF'}
            height={6}
          />
        </StatCard>
      </div>

      {/* Chart Row 1: Line + Provider Health */}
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
                  {p.latency != null && (
                    <span style={{ fontSize: 12, fontFamily: '"JetBrains Mono", monospace', color: '#6B7280' }}>
                      {p.latency.toFixed(2)}ms
                    </span>
                  )}
                  <StatusBadge status={p.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Chart Row 2: Bar chart (cost by model) + Donut chart (cost distribution) */}
      <div className="chart-grid">
        <Card
          title="模型费用分布"
          extra={<Button type="text" size="small" onClick={() => navigate('/cost-center')}>成本中心 →</Button>}
        >
          <div style={{ height: 240 }}>
            {costTrends.length > 0 ? (
              <BarChart
                data={costTrends}
                budgetLine={costOverview?.monthlyBudget ? costOverview.monthlyBudget / 6 : undefined}
                budgetLabel="均分线"
              />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#6B7280', fontSize: 14 }}>
                暂无费用数据，开始调用 API 后即可查看
              </div>
            )}
          </div>
        </Card>

        <Card title="成本占比">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {costTrends.length > 0 ? (
              <>
{(() => {
                    const chartData = costTrends.slice(0, 5).map((item, i) => ({
                      label: item.label,
                      value: item.value,
                      color: ['#0066FF', '#5B5FC7', '#0D9F6E', '#F59E0B', '#8B5CF6'][i],
                    }));
                    const chartTotal = chartData.reduce((s, d) => s + d.value, 0);
                    const centerVal = chartTotal >= 1000
                      ? `¥${(chartTotal / 1000).toFixed(2)}K`
                      : `¥${chartTotal.toFixed(2)}`;
                    return (
                      <DonutChart
                        data={chartData}
                        centerLabel={centerVal}
                        centerSub="本月"
                        size={180}
                        strokeWidth={28}
                      />
                    );
                  })()}
                <div style={{ width: '100%', marginTop: 12 }}>
                  {costTrends.slice(0, 5).map((item, i) => {
                    const colors = ['#0066FF', '#5B5FC7', '#0D9F6E', '#F59E0B', '#8B5CF6'];
                    const total = costTrends.reduce((s, d) => s + d.value, 0);
                    const pct = total > 0 ? +((item.value / total) * 100).toFixed(2) : 0;
                    return (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0', fontSize: 12 }}>
                        <span className="color-dot" style={{ background: colors[i] }} />
                        <span style={{ flex: 1, color: '#4A5068' }}>{item.label}</span>
                        <span style={{ color: '#6B7280', fontFamily: '"JetBrains Mono", monospace' }}>¥{item.value.toFixed(2)}</span>
                        <span style={{ width: 40, textAlign: 'right', fontWeight: 500, color: '#1A1D2E' }}>{pct.toFixed(2)}%</span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div style={{ padding: '48px 24px', color: '#6B7280', fontSize: 14, textAlign: 'center' }}>
                暂无数据
              </div>
            )}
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
