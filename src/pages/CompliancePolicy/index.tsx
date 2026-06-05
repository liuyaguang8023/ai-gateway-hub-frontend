import { Button, Timeline } from 'antd';
import { SafetyCertificateOutlined } from '@ant-design/icons';

export default function CompliancePolicy() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>合规策略</h1>
          <div className="page-desc">自定义策略规则，确保 AI 使用符合公司合规政策 (P1-02, v1.2)</div>
        </div>
      </div>
      <div className="coming-soon-page">
        <div style={{ width: 64, height: 64, borderRadius: 16, background: '#FEF3E2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <SafetyCertificateOutlined style={{ fontSize: 32, color: '#D97706' }} />
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>合规策略引擎 — v1.2 即将上线</h2>
        <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 24, maxWidth: 480 }}>
          自定义合规策略规则（禁止调用特定模型、限制特定部门使用等），执行延迟 &lt;10ms，违规拦截率 100%。
        </p>
        <div style={{ textAlign: 'left', maxWidth: 400, marginBottom: 24 }}>
          <Timeline
            items={[
              { color: 'green', children: 'v1.0: 基础 RBAC 权限控制 ✓' },
              { color: 'blue', children: 'v1.2: 自定义策略规则引擎 (计划中)' },
              { color: 'gray', children: 'v2.0: AI 驱动的异常行为检测' },
            ]}
          />
        </div>
        <Button type="primary" disabled>预计 v1.2 交付 (Sprint 13-15)</Button>
      </div>
    </div>
  );
}
