import { Button } from 'antd';
import { FundOutlined } from '@ant-design/icons';

export default function BudgetMgmt() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>预算管理</h1>
          <div className="page-desc">设置部门预算与告警阈值 (P1-01, v1.1)</div>
        </div>
      </div>
      <div className="coming-soon-page">
        <div style={{ width: 64, height: 64, borderRadius: 16, background: '#E6F0FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <FundOutlined style={{ fontSize: 32, color: '#0066FF' }} />
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>预算管理 — v1.1 即将上线</h2>
        <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 24, maxWidth: 480 }}>
          预算设置、80%/100% 阈值告警、告警触达 &gt;99%。预计 Sprint 11-12 交付。
        </p>
        <Button type="primary" disabled>功能开发中</Button>
      </div>
    </div>
  );
}
