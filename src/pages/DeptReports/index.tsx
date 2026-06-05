import { useState, useEffect } from 'react';
import { Card, Table, Tag, Spin, message } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';
import { fetchDeptCosts, type DeptCostItem } from '../../api/client';
import type { ColumnsType } from 'antd/es/table';

const columns: ColumnsType<DeptCostItem> = [
  {
    title: '部门',
    dataIndex: 'department',
    key: 'department',
    render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
  },
  {
    title: '成本',
    dataIndex: 'cost',
    key: 'cost',
    sorter: (a, b) => a.cost - b.cost,
    render: (val) => (
      <span style={{ fontFamily: '"JetBrains Mono", monospace', fontVariantNumeric: 'tabular-nums' }}>
        ¥{val.toLocaleString()}
      </span>
    ),
  },
  {
    title: 'Token 消耗',
    dataIndex: 'tokens',
    key: 'tokens',
    render: (val) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{val.toLocaleString()}</span>,
  },
  {
    title: '占比',
    dataIndex: 'percentage',
    key: 'percentage',
    sorter: (a, b) => a.percentage - b.percentage,
    render: (pct, record) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ flex: 1, height: 6, background: '#F0F1F5', borderRadius: 3, overflow: 'hidden', maxWidth: 120 }}>
          <div style={{ height: '100%', width: `${pct}%`, background: record.color, borderRadius: 3 }} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 500 }}>{pct}%</span>
      </div>
    ),
  },
];

export default function DeptReports() {
  const [deptCosts, setDeptCosts] = useState<DeptCostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeptCosts()
      .then(setDeptCosts)
      .catch((err) => message.error(err.message || '加载部门报告失败'))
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
          <h1>部门报告</h1>
          <div className="page-desc">按部门/项目维度生成 AI 使用报告 (P1-06, v1.1)</div>
        </div>
        <Tag color="blue" icon={<FileTextOutlined />} style={{ padding: '4px 12px', fontSize: 13 }}>
          月度报告自动生成
        </Tag>
      </div>

      <Card title="部门成本归因报告">
        {deptCosts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: '#6B7280' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: '#ECECF8', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <FileTextOutlined style={{ fontSize: 32, color: '#5B5FC7' }} />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>部门报告 — v1.1 即将上线</h2>
            <p style={{ fontSize: 14, maxWidth: 480, margin: '0 auto' }}>
              按部门/项目维度的 AI 使用量、Token 消耗、成本归因报告。报告生成 &lt;5 秒。预计 Sprint 11-12 交付。
            </p>
          </div>
        ) : (
          <Table columns={columns} dataSource={deptCosts} rowKey="department" pagination={false} size="middle" />
        )}
      </Card>
    </div>
  );
}
