import { useState, useEffect } from 'react';
import { Button, Modal, Form, Input, Select, Switch, Tag, message, Row, Col, Spin } from 'antd';
import { PlusOutlined, SettingOutlined, ApiOutlined } from '@ant-design/icons';
import StatusBadge from '../../components/StatusBadge';
import { fetchProviders, createProvider, updateProvider, toggleProvider } from '../../api/client';
import type { ProviderModel } from '../../api/client';

export default function ProviderConfig() {
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<ProviderModel[]>([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<ProviderModel | null>(null);
  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  const loadProviders = () => {
    fetchProviders()
      .then(setProviders)
      .catch((err) => message.error('加载 Provider 列表失败: ' + err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProviders();
  }, []);

  const handleEdit = (provider: ProviderModel) => {
    setEditingProvider(provider);
    editForm.setFieldsValue({
      name: provider.name,
      endpoint: provider.endpoint,
      apiKey: provider.apiKeyConfigured ? '••••••••••••••••' : '',
      proxyEnabled: provider.proxyEnabled,
    });
    setEditModalOpen(true);
  };

  const handleEditSave = () => {
    editForm.validateFields().then((values) => {
      if (!editingProvider) return;
      updateProvider(editingProvider.id, {
        endpoint: values.endpoint,
        apiKey: values.apiKey && values.apiKey !== '••••••••••••••••' ? values.apiKey : undefined,
        proxyEnabled: values.proxyEnabled,
      })
        .then(() => {
          message.success(`${editingProvider.name} 配置已保存`);
          setEditModalOpen(false);
          return fetchProviders();
        })
        .then((data) => {
          if (data) setProviders(data);
        })
        .catch((err) => message.error('保存失败: ' + err.message));
    });
  };

  const handleAddProvider = () => {
    addForm.validateFields().then((values) => {
      const modelsInput: string = values.models || '';
      const modelList = modelsInput
        .split(',')
        .map((m: string) => m.trim())
        .filter(Boolean);

      createProvider({
        name: values.name,
        vendor: values.vendor,
        type: values.type || values.vendor,
        endpoint: values.endpoint,
        apiKey: values.apiKey || undefined,
        models: modelList,
      })
        .then((newProvider) => {
          message.success(`Provider「${newProvider.name}」已创建`);
          setAddModalOpen(false);
          addForm.resetFields();
          return fetchProviders();
        })
        .then((data) => {
          if (data) setProviders(data);
        })
        .catch((err) => message.error('创建失败: ' + err.message));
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
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModalOpen(true)}>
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
        open={editModalOpen}
        onOk={handleEditSave}
        onCancel={() => setEditModalOpen(false)}
        okText="保存配置"
        cancelText="取消"
        width={560}
      >
        <Form form={editForm} layout="vertical" style={{ marginTop: 16 }}>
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

      {/* Add Provider Modal */}
      <Modal
        title="添加 Provider"
        open={addModalOpen}
        onOk={handleAddProvider}
        onCancel={() => { setAddModalOpen(false); addForm.resetFields(); }}
        okText="创建 Provider"
        cancelText="取消"
        width={560}
      >
        <Form form={addForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="Provider 名称" name="name" rules={[{ required: true, message: '请输入 Provider 名称' }]}>
            <Input placeholder="例如：OpenAI、Azure OpenAI、Claude" />
          </Form.Item>
          <Form.Item label="供应商" name="vendor" rules={[{ required: true, message: '请选择供应商' }]}>
            <Select placeholder="选择 AI 供应商">
              <Select.Option value="OpenAI">OpenAI</Select.Option>
              <Select.Option value="Anthropic">Anthropic</Select.Option>
              <Select.Option value="Google">Google AI</Select.Option>
              <Select.Option value="Meta">Meta</Select.Option>
              <Select.Option value="Mistral">Mistral</Select.Option>
              <Select.Option value="Azure">Azure OpenAI</Select.Option>
              <Select.Option value="Tongyi">通义千问</Select.Option>
              <Select.Option value="Wenxin">文心一言</Select.Option>
              <Select.Option value="Zhipu">智谱 AI</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="Provider 类型" name="type">
            <Select placeholder="可选，与供应商一致">
              <Select.Option value="openai">openai</Select.Option>
              <Select.Option value="anthropic">anthropic</Select.Option>
              <Select.Option value="google">google</Select.Option>
              <Select.Option value="tongyi">tongyi</Select.Option>
              <Select.Option value="wenxin">wenxin</Select.Option>
              <Select.Option value="zhipu">zhipu</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="API 端点" name="endpoint" rules={[{ required: true, message: '请输入 API 端点' }]}>
            <Input prefix={<ApiOutlined />} placeholder="例如：https://api.openai.com" />
          </Form.Item>
          <Form.Item label="API Key" name="apiKey">
            <Input.Password placeholder="输入 Provider API Key（选填）" />
          </Form.Item>
          <Form.Item label="接入模型" name="models" help="输入模型名称，多个用逗号分隔">
            <Input placeholder="例如：gpt-4o, gpt-4-turbo, gpt-3.5-turbo" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
