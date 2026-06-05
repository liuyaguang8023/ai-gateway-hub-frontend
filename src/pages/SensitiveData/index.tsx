import { Card, Timeline, Statistic, Row, Col } from 'antd';
import { LockOutlined, SafetyOutlined, WarningOutlined } from '@ant-design/icons';

export default function SensitiveData() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>敏感数据检测</h1>
          <div className="page-desc">在 AI 请求发出前自动检测并脱敏/拦截含敏感数据的请求 (P1-03, v1.3)</div>
        </div>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="今日检测请求"
              value={0}
              suffix="次"
              prefix={<SafetyOutlined />}
              valueStyle={{ color: '#0066FF' }}
            />
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
              检测引擎尚未启用
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="检测到敏感数据"
              value={0}
              suffix="次"
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#D97706' }}
            />
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
              无拦截记录
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="拦截率"
              value="—"
              precision={1}
              suffix="%"
              prefix={<LockOutlined />}
              valueStyle={{ color: '#0D9F6E' }}
            />
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
              目标: 100% 拦截率
            </div>
          </Card>
        </Col>
      </Row>

      <Card title="支持的敏感数据类型" style={{ marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            { label: '身份证号', desc: '18 位公民身份证号' },
            { label: '银行卡号', desc: '16-19 位银行卡号' },
            { label: '手机号码', desc: '11 位手机号' },
            { label: '邮箱地址', desc: '标准邮箱格式' },
            { label: 'API Key / Token', desc: '各类密钥凭证' },
            { label: 'IP 地址', desc: 'IPv4 / IPv6' },
          ].map((item) => (
            <div key={item.label} style={{ padding: '10px 12px', background: '#F9FAFB', borderRadius: 6, border: '1px solid #F0F1F5' }}>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{item.label}</div>
              <div style={{ fontSize: 12, color: '#6B7280' }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="版本路线图">
        <Timeline
          items={[
            { color: 'green', children: 'v1.0: API Key 基础管理 ✓' },
            { color: 'green', children: 'v1.2: 合规策略引擎 (规则层)' },
            { color: 'blue', children: 'v1.3: 敏感数据检测引擎 (数据层，计划中)' },
            { color: 'gray', children: 'v2.0: 自适应 NLP 检测模型' },
          ]}
        />
      </Card>
    </div>
  );
}
