import { useState, useEffect } from 'react';
import { Button, Modal, Form, Input, Select, Switch, Tag, message, Row, Col, Spin } from 'antd';
import { PlusOutlined, SettingOutlined, ApiOutlined } from '@ant-design/icons';
import StatusBadge from '../../components/StatusBadge';
import { fetchProviders, updateProvider, toggleProvider } from '../../api/client';
import type { ProviderModel } from '../../api/client';

export default function ProviderConfig() {
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<ProviderModel[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<ProviderModel | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchProviders()
      .then(setProviders)
      .catch((err) => message.error('加载 Provider 列表失败: ' + err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleEdit = (provider: ProviderModel) => {
    setEditingProvider(provider);
    form.setFieldsValue({
      name: provider.name,
      endpoint: provider.endpoint,
      apiKey: provider.apiKeyConfigured ? '••••••••••••••••' : '',
      proxyEnabled: provider.proxyEnabled,
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (!editingProvider) return;
      updateProvider(editingProvider.id, {
        endpoint: values.endpoint,
        apiKey: values.apiKey && values.apiKey !== '••••••••••••••••' ? values.apiKey : undefined,
        proxyEnabled: values.proxyEnabled,
      })
        .then(() => {
          message.success(`${editingProvider.name} 配置已保存`);
          setModalOpen(false);
          // Refresh provider list
          return fetchProviders();
        })
        .then((data) => {
          if (data) setProviders(data);
        })
        .catch((err) => message.error('保存失败: ' + err.message));
    });
  };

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
          <h1>Provider 配置</h1>
          <div className="page-desc">管理 AI 服务提供商接入与代理加速配置 (P0-01, P0-02)</div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => message.info('添加 Provider 功能（演示）')}>
          添加 Provider
        </Button>
      </div>

      <Row gutter={[16, 16]}>
        {providers.map((provider) => (
          <Col xs={24} sm={12} lg={8} key={provider.id}>
            <div className="provider-card" onClick={() => handleEdit(provider)}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: provider.apiKeyConfigured ? '#E6F0FF' : '#F0F1F5',
                    color: provider.apiKeyConfigured ? '#0066FF' : '#6B7280',
                    fontWeight: 700, fontSize: 16,
                  }}>
                    {provider.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{provider.name}</div>
                    <div style={{ fontSize: 12, color: '#6B7280' }}>{provider.vendor}</div>
                  </div>
                </div>
                <StatusBadge status={provider.status} />
              </div>

              {/* Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: '#6B7280' }}>接入模型</span>
                  <span style={{ fontWeight: 500 }}>{provider.models.length} 个</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: '#6B7280' }}>代理加速</span>
                  <Tag color={provider.proxyEnabled ? 'blue' : 'default'} style={{ margin: 0 }}>
                    {provider.proxyEnabled ? '已启用' : '未启用'}
                  </Tag>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: '#6B7280' }}>API Key</span>
                  <span style={{ color: provider.apiKeyConfigured ? '#0D9F6E' : '#D97706', fontWeight: 500 }}>
                    {provider.apiKeyConfigured ? '已配置' : '未配置'}
                  </span>
                </div>
                {provider.latency !== null && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: '#6B7280' }}>当前延迟</span>
                    <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, fontWeight: 500 }}>
                      {provider.latency}ms
                    </span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: '#6B7280' }}>月度成本</span>
                  <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, fontWeight: 500 }}>
                    ¥{provider.monthlyCost.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Models list */}
              <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {provider.models.map((m) => (
                  <Tag key={m} style={{ fontSize: 11 }}>{m}</Tag>
                ))}
              </div>

              {/* Edit hint */}
              <div style={{ marginTop: 12, fontSize: 12, color: '#0066FF' }}>
                <SettingOutlined style={{ marginRight: 4 }} />点击配置
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Edit Provider Modal */}
      <Modal
        title={`配置 Provider — ${editingProvider?.name || ''}`}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="保存配置"
        cancelText="取消"
        width={560}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="Provider 名称" name="name">
            <Input disabled />
          </Form.Item>
          <Form.Item label="API 端点" name="endpoint">
            <Input prefix={<ApiOutlined />} />
          </Form.Item>
          <Form.Item label="API Key" name="apiKey">
            <Input.Password placeholder="输入 Provider API Key" />
          </Form.Item>
          <Form.Item label="代理加速" name="proxyEnabled" valuePropName="checked">
            <Switch checkedChildren="启用" unCheckedChildren="关闭" />
          </Form.Item>
          {editingProvider?.proxyEnabled && (
            <Form.Item label="代理节点" name="proxyNode" initialValue="auto">
              <Select style={{ width: '100%' }}>
                <Select.Option value="auto">自动选择最优节点</Select.Option>
                <Select.Option value="us-west">美国西部 (us-west)</Select.Option>
                <Select.Option value="us-east">美国东部 (us-east)</Select.Option>
                <Select.Option value="sg">新加坡 (sg)</Select.Option>
                <Select.Option value="jp">日本 (jp)</Select.Option>
              </Select>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
