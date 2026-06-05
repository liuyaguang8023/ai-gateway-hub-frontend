import { Card, Button, Select, Input, Space, message } from 'antd';
import { useNavigate } from 'react-router-dom';


import StatusBadge from '../../components/StatusBadge';
import VersionTag from '../../components/VersionTag';
import KeyDisplay from '../../components/KeyDisplay';

export default function ModelDetail() {
  const navigate = useNavigate();

  const apiKeys = [
    { id: '1', name: '生产环境 Key', keyPreview: 'sk-proj-a8f3...k2m9', fullKey: 'sk-proj-a8f3b2c1d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4i5j6k7l8m9', status: 'active' as const },
    { id: '2', name: '测试环境 Key', keyPreview: 'sk-test-b2c7...p4n1', fullKey: 'sk-test-b2c7d8e9f0g1h2i3j4k5l6m7n8o9p0q1r2s3t4u5v6w7x8y9z0a1b2c3d4e5f6g7h8i9j0', status: 'active' as const },
    { id: '3', name: '旧版 Key（已过期）', keyPreview: 'sk-old-c9d2...q8r3', fullKey: 'sk-old-c9d2e3f4g5h6i7j8k9l0m1n2o3p4q5r6s7t8u9v0w1x2y3z4a5b6c7d8e9f0g1h2i3j4k5l6', status: 'expired' as const },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <a style={{ fontSize: 14, color: '#4A5068' }} onClick={() => navigate('/models')}>模型管理</a>
            <span style={{ fontSize: 14, color: '#6B7280' }}>/</span>
            <span style={{ fontSize: 14, color: '#1A1D2E' }}>GPT-4o</span>
          </div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 0 }}>
            GPT-4o
            <VersionTag version="v1.2.0" />
            <StatusBadge status="online" />
          </h1>
        </div>
        <Space>
          <Button>停用模型</Button>
          <Button type="primary">保存配置</Button>
        </Space>
      </div>

      <div className="detail-grid">
        {/* Basic Info */}
        <Card title="基本信息">
          {[
            { label: '模型名称', value: 'GPT-4o' },
            { label: '供应商', value: 'OpenAI' },
            { label: '版本', value: <VersionTag version="v1.2.0" /> },
            { label: '模型类型', value: '多模态大语言模型' },
            { label: '上下文窗口', value: <span className="font-mono" style={{ fontSize: 13 }}>128K tokens</span> },
            { label: '创建时间', value: '2025-03-15 10:30:00' },
            { label: '最后更新', value: '2025-07-01 14:22:00' },
          ].map((row) => (
            <div key={row.label} style={{ display: 'flex', padding: '4px 0', fontSize: 14 }}>
              <span style={{ color: '#4A5068', width: 120, flexShrink: 0 }}>{row.label}</span>
              <span style={{ color: '#1A1D2E', flex: 1 }}>{row.value}</span>
            </div>
          ))}
        </Card>

        {/* API Key Management */}
        <Card
          title="API Key 管理"
          extra={<Button type="text" size="small" onClick={() => message.info('添加 Key 功能（原型演示）')}>+ 新增 Key</Button>}
        >
          {apiKeys.map((key) => (
            <div key={key.id} style={{ display: 'flex', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #F0F1F5', gap: 16 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{key.name}</div>
                <KeyDisplay fullKey={key.fullKey} preview={key.keyPreview} />
              </div>
              <StatusBadge status={key.status} />
              {key.status !== 'expired' ? (
                <Button size="small" type="text">轮换</Button>
              ) : (
                <Button size="small" danger>删除</Button>
              )}
            </div>
          ))}
        </Card>

        {/* Routing Strategy */}
        <Card title="路由策略配置" style={{ gridColumn: '1 / -1' }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>负载均衡策略</label>
            <Select defaultValue="weighted" style={{ width: 320 }}>
              <Select.Option value="weighted">加权轮询（Weighted Round Robin）</Select.Option>
              <Select.Option value="least">最少连接（Least Connections）</Select.Option>
              <Select.Option value="random">随机（Random）</Select.Option>
              <Select.Option value="latency">延迟优先（Latency First）</Select.Option>
            </Select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>失败处理</label>
            <Select defaultValue="failover" style={{ width: 320 }}>
              <Select.Option value="failover">自动故障转移（Failover）</Select.Option>
              <Select.Option value="error">返回错误</Select.Option>
              <Select.Option value="fallback">降级到备用模型</Select.Option>
            </Select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>超时设置</label>
            <Space>
              <Input defaultValue="30" style={{ width: 80 }} />
              <span style={{ color: '#4A5068' }}>秒</span>
            </Space>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>速率限制</label>
            <Space>
              <Input defaultValue="100" style={{ width: 80 }} />
              <span style={{ color: '#4A5068' }}>请求/分钟</span>
            </Space>
          </div>
        </Card>
      </div>
    </div>
  );
}
