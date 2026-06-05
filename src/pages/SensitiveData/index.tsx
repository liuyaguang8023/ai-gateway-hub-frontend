import { Button, Timeline } from 'antd';
import { LockOutlined } from '@ant-design/icons';

export default function SensitiveData() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>敏感数据检测</h1>
          <div className="page-desc">在 AI 请求发出前自动检测并脱敏/拦截含敏感数据的请求 (P1-03, v1.3)</div>
        </div>
      </div>
      <div className="coming-soon-page">
        <div style={{ width: 64, height: 64, borderRadius: 16, background: '#FEF0F0', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <LockOutlined style={{ fontSize: 32, color: '#DC2626' }} />
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>敏感数据检测 — v1.3 即将上线</h2>
        <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 24, maxWidth: 480 }}>
          PII 检测召回率 &gt;95%，误报率 &lt;5%，检测延迟 &lt;30ms。支持 PII/密钥/身份证/银行卡等敏感数据类型自动识别。
        </p>
        <div style={{ textAlign: 'left', maxWidth: 440, marginBottom: 24 }}>
          <Timeline
            items={[
              { color: 'green', children: 'v1.0: API Key 基础管理 ✓' },
              { color: 'green', children: 'v1.2: 合规策略引擎 (规则层)' },
              { color: 'blue', children: 'v1.3: 敏感数据检测引擎 (数据层，计划中)' },
              { color: 'gray', children: 'v2.0: 自适应 NLP 检测模型' },
            ]}
          />
        </div>
        <Button type="primary" disabled>预计 v1.3 交付 (Sprint 16-19)</Button>
      </div>
    </div>
  );
}
