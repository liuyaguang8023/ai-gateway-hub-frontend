import { useState, useEffect } from 'react';
import { Button, Card, Table, Tag, Spin, message } from 'antd';
import { FundOutlined } from '@ant-design/icons';
import ProgressBar from '../../components/ProgressBar';
import { fetchBudgets, type BudgetItem } from '../../api/client';

export default function BudgetMgmt() {
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBudgets()
      .then(setBudgets)
      .catch((err) => message.error(err.message || '加载预算数据失败'))
      .finally(() => setLoading(false));
  }, []);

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
          <h1>预算管理</h1>
          <div className="page-desc">设置部门预算与告警阈值 (P1-01, v1.1)</div>
        </div>
        <Button type="primary" disabled icon={<FundOutlined />}>添加预算（v1.1 上线）</Button>
      </div>

      <Card title="预算使用进度" style={{ marginBottom: 16 }}>
        {budgets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: '#6B7280' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: '#E6F0FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <FundOutlined style={{ fontSize: 32, color: '#0066FF' }} />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>预算管理 — v1.1 即将上线</h2>
            <p style={{ fontSize: 14, color: '#6B7280', maxWidth: 480, margin: '0 auto' }}>
              预算设置、80%/100% 阈值告警、告警触达 &gt;99%。预计 Sprint 11-12 交付。
            </p>
          </div>
        ) : (
          budgets.map((budget) => {
            const pct = Math.round((budget.used / budget.total) * 100);
            const color = pct >= 80 ? '#DC2626' : pct >= 60 ? '#D97706' : '#0066FF';
            return (
              <div key={budget.id} style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 14 }}>
                  <div>
                    <span style={{ fontWeight: 500 }}>{budget.department}</span>
                    <Tag color={pct >= 80 ? 'red' : pct >= 60 ? 'orange' : 'blue'} style={{ marginLeft: 8 }}>
                      {pct >= 80 ? '超出预算' : pct >= 60 ? '接近上限' : '正常'}
                    </Tag>
                  </div>
                  <span style={{ color: '#4A5068', fontVariantNumeric: 'tabular-nums' }}>
                    ¥{budget.used.toLocaleString()} / ¥{budget.total.toLocaleString()}
                  </span>
                </div>
                <ProgressBar percent={pct} color={color} />
              </div>
            );
          })
        )}
      </Card>
    </div>
  );
}
