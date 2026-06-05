import { useState, useEffect } from 'react';
import { Card, Table, Button, Tag, Switch, Modal, Form, Input, InputNumber, Select, message, Spin } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { fetchRoutingRules, createRoutingRule, fetchProviders, fetchModels, type RoutingRule, type ProviderModel, type ModelItem } from '../../api/client';

const strategyLabels: Record<string, string> = {
  weighted: '加权轮询',
  least_connections: '最少连接',
  random: '随机',
  latency_first: '延迟优先',
};

const strategyOptions = [
  { value: 'weighted', label: '加权轮询 (Weighted Round Robin)' },
  { value: 'least_connections', label: '最少连接 (Least Connections)' },
  { value: 'random', label: '随机 (Random)' },
  { value: 'latency_first', label: '延迟优先 (Latency First)' },
];

export default function RoutingStrategy() {
  const [data, setData] = useState<RoutingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addForm] = Form.useForm();
  const [providers, setProviders] = useState<ProviderModel[]>([]);
  const [models, setModels] = useState<ModelItem[]>([]);

  const loadData = () => {
    setLoading(true);
    fetchRoutingRules()
      .then((rules) => setData(rules))
      .catch((err) => message.error(err.message || '加载路由规则失败'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    fetchProviders().then(setProviders).catch(() => {});
    fetchModels().then(setModels).catch(() => {});
  }, []);

  const handleToggle = (id: string, enabled: boolean) => {
    setData((prev) => prev.map((rule) => (rule.id === id ? { ...rule, enabled: !enabled } : rule)));
    message.success(`规则已${enabled ? '禁用' : '启用'}`);
  };

  const handleAddRule = () => {
    addForm.validateFields().then((values) => {
      createRoutingRule(values)
        .then((newRule) => {
          message.success(`路由规则「${newRule.name}」已创建`);
          setAddModalOpen(false);
          addForm.resetFields();
          loadData();
        })
        .catch((err) => message.error('创建失败: ' + err.message));
    });
  };

  const providerOptions = providers.map((p) => ({ value: p.id, label: p.name }));
  const modelOptions = models.map((m) => ({ value: m.id, label: `${m.name} (${m.provider})` }));

  const columns: ColumnsType<RoutingRule> = [
    {
      title: '规则名称',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: '模型',
      dataIndex: 'model',
      key: 'model',
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          <div style={{ fontSize: 12, color: '#6B7280' }}>{record.provider}</div>
        </div>
      ),
    },
    {
      title: '负载策略',
      dataIndex: 'strategy',
      key: 'strategy',
      render: (s: string) => (
        <Tag color={s === 'latency_first' ? 'green' : s === 'weighted' ? 'blue' : 'default'}>
          {strategyLabels[s] || s}
        </Tag>
      ),
    },
    {
      title: '权重',
      dataIndex: 'weight',
      key: 'weight',
      render: (val) => val ? `${val}%` : '—',
    },
    {
      title: '故障转移',
      dataIndex: 'fallbackModel',
      key: 'fallback',
      render: (text) => text ? <Tag>{text}</Tag> : '—',
    },
    {
      title: '超时',
      dataIndex: 'timeout',
      key: 'timeout',
      render: (val) => <span style={{ fontFamily: '"JetBrains Mono", monospace' }}>{val}s</span>,
    },
    {
      title: '速率限制',
      dataIndex: 'rateLimit',
      key: 'rateLimit',
      render: (val) => <span style={{ fontFamily: '"JetBrains Mono", monospace' }}>{val} req/min</span>,
    },
    {
      title: '启用',
      dataIndex: 'enabled',
      key: 'enabled',
      render: (enabled: boolean, record) => (
        <Switch checked={enabled} size="small" onChange={() => handleToggle(record.id, enabled)} />
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>路由策略</h1>
          <div className="page-desc">配置模型请求的负载均衡、故障转移与限流策略</div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModalOpen(true)}>
          添加规则
        </Button>
      </div>

      <Card style={{ padding: 0 }} bodyStyle={{ padding: 0 }}>
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={false}
            size="middle"
          />
        </Spin>
      </Card>

      {/* Add Rule Modal */}
      <Modal
        title="添加路由规则"
        open={addModalOpen}
        onOk={handleAddRule}
        onCancel={() => { setAddModalOpen(false); addForm.resetFields(); }}
        okText="创建规则"
        cancelText="取消"
        width={560}
      >
        <Form form={addForm} layout="vertical" style={{ marginTop: 16 }} initialValues={{ strategy: 'weighted', enabled: true, timeout: 30, rateLimit: 100 }}>
          <Form.Item label="规则名称" name="name" rules={[{ required: true, message: '请输入规则名称' }]}>
            <Input placeholder="例如：GPT-4o 优先路由" />
          </Form.Item>
          <Form.Item label="Provider" name="providerId" rules={[{ required: true, message: '请选择 Provider' }]}>
            <Select placeholder="选择 Provider" options={providerOptions} />
          </Form.Item>
          <Form.Item label="模型" name="modelId">
            <Select placeholder="选择模型（选填）" options={modelOptions} allowClear />
          </Form.Item>
          <Form.Item label="负载策略" name="strategy" rules={[{ required: true, message: '请选择负载策略' }]}>
            <Select options={strategyOptions} />
          </Form.Item>
          <Form.Item label="权重 (%)" name="weight">
            <InputNumber style={{ width: '100%' }} min={0} max={100} placeholder="仅加权轮询时需要" />
          </Form.Item>
          <Form.Item label="故障转移模型" name="fallbackModelId">
            <Select placeholder="选择备用模型（选填）" options={modelOptions} allowClear />
          </Form.Item>
          <Form.Item label="超时 (秒)" name="timeout">
            <InputNumber style={{ width: '100%' }} min={1} max={300} placeholder="30" />
          </Form.Item>
          <Form.Item label="速率限制 (请求/分钟)" name="rateLimit">
            <InputNumber style={{ width: '100%' }} min={1} max={10000} placeholder="100" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
