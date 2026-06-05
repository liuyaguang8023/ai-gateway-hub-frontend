import { Button } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';

export default function DeptReports() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>部门报告</h1>
          <div className="page-desc">按部门/项目维度生成 AI 使用报告 (P1-06, v1.1)</div>
        </div>
      </div>
      <div className="coming-soon-page">
        <div style={{ width: 64, height: 64, borderRadius: 16, background: '#ECECF8', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <FileTextOutlined style={{ fontSize: 32, color: '#5B5FC7' }} />
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>部门报告 — v1.1 即将上线</h2>
        <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 24, maxWidth: 480 }}>
          按部门/项目维度的 AI 使用量、Token 消耗、成本归因报告。报告生成 &lt;5 秒。预计 Sprint 11-12 交付。
        </p>
        <Button type="primary" disabled>功能开发中</Button>
      </div>
    </div>
  );
}
