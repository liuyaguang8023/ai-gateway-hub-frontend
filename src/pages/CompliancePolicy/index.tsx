import { Card, Timeline, Tag, Button } from 'antd';
import { SafetyCertificateOutlined, CheckCircleOutlined } from '@ant-design/icons';

const activePolicies = [
  { id: '1', name: '禁止调用特定模型', scope: '全局', status: 'active' },
  { id: '2', name: '限制 API Key 跨部门使用', scope: '部门级', status: 'active' },
  { id: '3', name: '敏感数据拦截', scope: '全局', status: 'active' },
];

const complianceTimelineItems = [
  { color: 'green', children: 'v1.0: 基础 RBAC 权限控制 ✓' },
  { color: 'blue', children: 'v1.2: 自定义策略规则引擎 (计划中)' },
  { color: 'gray', children: 'v2.0: AI 驱动的异常行为检测' },
];

export default function CompliancePolicy() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>合规策略</h1>
          <div className="page-desc">自定义策略规则，确保 AI 使用符合公司合规政策 (P1-02, v1.2)</div>
        </div>
        <Button type="primary" disabled icon={<SafetyCertificateOutlined />}>新建策略（v1.2 上线）</Button>
      </div>

      <Card title="已启用的默认策略" style={{ marginBottom: 16 }}>
        {activePolicies.map((policy) => (
          <div key={policy.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #F0F1F5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircleOutlined style={{ color: '#0D9F6E', fontSize: 16 }} />
              <span style={{ fontSize: 14, fontWeight: 500 }}>{policy.name}</span>
              <Tag color="blue">{policy.scope}</Tag>
            </div>
            <Tag color="green">已启用</Tag>
          </div>
        ))}
      </Card>

      <Card title="版本路线图">
        <div style={{ textAlign: 'left', maxWidth: 480 }}>
          <Timeline items={complianceTimelineItems} />
        </div>
      </Card>
    </div>
  );
}
