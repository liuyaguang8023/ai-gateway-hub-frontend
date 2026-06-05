import { useState, useEffect } from 'react';
import { Card, Button, Select, Spin, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/StatCard';
import ProgressBar from '../../components/ProgressBar';
import BarChart from '../../components/BarChart';
import DonutChart from '../../components/DonutChart';
import {
  fetchCostOverview,
  fetchTokenCosts,
  fetchDeptCosts,
  fetchBudgets,
  fetchCostTrends,
} from '../../api/client';
import type {
  CostOverview,
  TokenCostItem,
  DeptCostItem,
  BudgetItem,
  TrendPoint,
} from '../../api/client';

export default function CostCenter() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<CostOverview | null>(null);
  const [tokenCosts, setTokenCosts] = useState<TokenCostItem[]>([]);
  const [deptCosts, setDeptCosts] = useState<DeptCostItem[]>([]);
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [costTrends, setCostTrends] = useState<TrendPoint[]>([]);
  const [selectedMonth, setSelectedMonth] = useState('2025-07');

  const loadCostData = () => {
    setLoading(true);
    Promise.all([
      fetchCostOverview(),
      fetchTokenCosts(),
      fetchDeptCosts(),
      fetchBudgets(),
      fetchCostTrends(),
    ])
      .then(([ov, tokens, depts, budgetData, trendData]) => {
        setOverview(ov);
        setTokenCosts(tokens);
        setDeptCosts(depts);
        setBudgets(budgetData);
        setCostTrends(trendData);
      })
      .catch((err) => message.error('加载成本数据失败: ' + err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCostData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleExport = () => {
    const bill = {
      exportTime: new Date().toISOString(),
      month: selectedMonth,
      overview,
      tokenCosts,
      deptCosts,
      budgets,
      costTrends,
    };
    const blob = new Blob([JSON.stringify(bill, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cost-bill-${selectedMonth}.json`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('账单已导出');
  };

  const handleMonthChange = (value: string) => {
    setSelectedMonth(value);
    message.info(`已切换到 ${value === '2025-07' ? '2025年7月' : value === '2025-06' ? '2025年6月' : '2025年5月'} 的数据`);
    // In production, re-fetch data for selected month
    loadCostData();
  };

  const totalTokens = tokenCosts.reduce((sum, t) => sum + t.totalTokens, 0);
  const totalCost = tokenCosts.reduce((sum, t) => sum + t.cost, 0);
  const avgCostPer1kTokens =
    totalTokens > 0 ? ((totalCost / totalTokens) * 1000).toFixed(2) : '0.00';

  const tokenDonutData = tokenCosts.map((item) => ({
    label: item.model,
    value: item.cost,
    color: item.color,
  }));

  const deptDonutData = deptCosts.map((item) => ({
    label: item.department,
    value: item.cost,
    color: item.color,
  }));

  const monthlyData =
    costTrends.length > 0
      ? costTrends.map((t) => ({ label: t.label, value: t.value }))
      : [
          { label: '1月', value: 6000 },
          { label: '2月', value: 8000 },
          { label: '3月', value: 10000 },
          { label: '4月', value: 9000 },
          { label: '5月', value: 12000 },
          { label: '6月', value: 14000 },
          { label: '7月', value: 12580 },
        ];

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
          <h1>成本总览</h1>
          <div className="page-desc">Token 级成本追踪与归因分析 (P0-04)</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Select value={selectedMonth} onChange={handleMonthChange} style={{ width: 140 }}>
            <Select.Option value="2025-07">2025年7月</Select.Option>
            <Select.Option value="2025-06">2025年6月</Select.Option>
            <Select.Option value="2025-05">2025年5月</Select.Option>
          </Select>
          <Button onClick={handleExport}>导出账单</Button>
        </div>
      </div>

      {/* Cost KPIs — 4 cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 16 }}>
        <StatCard
          label="本月总费用"
          value={`¥${(overview?.monthlyTotal ?? 12580).toLocaleString()}`}
          unit=".00"
          trend={{ direction: 'up', percent: '12.3%' }}
          accentColor="primary"
        />
        <StatCard
          label="预算使用率"
          value={overview?.budgetUsedPercent ?? 68}
          unit="%"
          target={`月度预算: ¥${(overview?.monthlyBudget ?? 18500).toLocaleString()}`}
          accentColor="warning"
        >
          <ProgressBar percent={overview?.budgetUsedPercent ?? 68} color="#D97706" />
        </StatCard>
        <StatCard
          label="本月 Token 消耗"
          value={(totalTokens / 1e6).toFixed(1)}
          unit="M"
          trend={{ direction: 'up', percent: '8.5%' }}
          accentColor="secondary"
        >
          <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
            输入 {(tokenCosts.reduce((s, t) => s + t.inputTokens, 0) / 1e6).toFixed(1)}M · 输出 {(tokenCosts.reduce((s, t) => s + t.outputTokens, 0) / 1e6).toFixed(1)}M
          </div>
        </StatCard>
        <StatCard
          label="均 Token 成本"
          value={`¥${avgCostPer1kTokens}`}
          unit="/1K"
          trend={{ direction: 'down', percent: '3.2%' }}
          target="优化节省: ¥420/月"
          accentColor="success"
        />
      </div>

      {/* Charts */}
      <div className="chart-grid">
        <Card title="费用趋势">
          <BarChart data={monthlyData} budgetLine={overview?.monthlyBudget ?? 18000} budgetLabel="预算线" width={600} height={220} />
        </Card>

        <Card title="模型费用分布">
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <DonutChart data={tokenDonutData} centerLabel={`¥${(totalCost / 1000).toFixed(1)}K`} centerSub="本月" size={160} strokeWidth={24} />
          </div>
          {tokenCosts.map((item) => (
            <div key={item.model} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 0' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, width: 110, flexShrink: 0 }}>
                <span className="color-dot" style={{ background: item.color }} />{item.model}
              </span>
              <div style={{ flex: 1, height: 6, background: '#F0F1F5', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${item.percentage}%`, background: item.color, borderRadius: 3 }} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 500, fontVariantNumeric: 'tabular-nums', width: 80, textAlign: 'right', flexShrink: 0 }}>
                ¥{item.cost.toLocaleString()}
              </span>
            </div>
          ))}
        </Card>
      </div>

      {/* Bottom Row: Department Attribution + Token Breakdown + Budget */}
      <div className="dashboard-bottom">
        <Card title="部门成本归因">
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <DonutChart data={deptDonutData} centerLabel={`¥${(totalCost / 1000).toFixed(1)}K`} centerSub="总计" size={140} strokeWidth={20} />
          </div>
          {deptCosts.map((item) => (
            <div key={item.department} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 0' }}>
              <span style={{ fontSize: 13, fontWeight: 500, width: 60 }}>{item.department}</span>
              <div style={{ flex: 1, height: 6, background: '#F0F1F5', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${item.percentage}%`, background: item.color, borderRadius: 3 }} />
              </div>
              <span style={{ fontSize: 13, fontFamily: '"JetBrains Mono", monospace', fontVariantNumeric: 'tabular-nums', width: 110, textAlign: 'right' }}>
                ¥{item.cost.toLocaleString()} ({item.percentage}%)
              </span>
            </div>
          ))}
          <div style={{ marginTop: 12, fontSize: 12, color: '#6B7280', textAlign: 'center' }}>
            {deptCosts.length > 0
              ? `💡 ${deptCosts[0].department}占比最高 (${deptCosts[0].percentage}%)，主要消耗在 GPT-4o 和 Claude 3.5 Sonnet`
              : '💡 暂无数据'}
          </div>
        </Card>

        <Card title="预算使用进度">
          {budgets.map((budget) => {
            const pct = Math.round((budget.used / budget.total) * 100);
            const color = pct >= 80 ? '#DC2626' : '#0066FF';
            return (
              <div key={budget.department} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, fontSize: 14 }}>
                  <span style={{ fontWeight: 500 }}>{budget.department}</span>
                  <span style={{ color: '#4A5068', fontVariantNumeric: 'tabular-nums' }}>
                    ¥{budget.used.toLocaleString()} / ¥{budget.total.toLocaleString()}
                  </span>
                </div>
                <ProgressBar percent={pct} color={color} />
                {pct >= 80 && (
                  <div style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>⚠️ 超过 80% 阈值，建议调整预算</div>
                )}
              </div>
            );
          })}
          <Button type="text" size="small" onClick={() => navigate('/budget')} style={{ marginTop: 8 }}>
            设置预算告警 →
          </Button>
        </Card>
      </div>
    </div>
  );
}
