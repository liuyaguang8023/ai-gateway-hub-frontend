import { useState, useEffect, useCallback } from 'react';
import { Card, Table, Input, Select, Button, Modal, Form, InputNumber, Spin, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import StatusBadge from '../../components/StatusBadge';
import VersionTag from '../../components/VersionTag';
import { fetchModels, createModel, fetchProviders } from '../../api/client';
import type { ModelItem, ProviderModel } from '../../api/client';

const { Search } = Input;

export default function ModelList() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [models, setModels] = useState<ModelItem[]>([]);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [vendorFilter, setVendorFilter] = useState<string>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addForm] = Form.useForm();
  const [providers, setProviders] = useState<ProviderModel[]>([]);

  const loadModels = useCallback(
    (search?: string, status?: string, vendor?: string) => {
      setLoading(true);
      fetchModels(search, status, vendor)
        .then(setModels)
        .catch((err) => message.error('加载模型列表失败: ' + err.message))
        .finally(() => setLoading(false));
    },
    [],
  );

  useEffect(() => {
    loadModels(searchText || undefined, statusFilter, vendorFilter);
  }, [statusFilter, vendorFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchProviders()
      .then(setProviders)
      .catch(() => {});
  }, []);

  const handleSearch = (value: string) => {
    setSearchText(value);
    loadModels(value || undefined, statusFilter, vendorFilter);
  };

  const handleAddModel = () => {
    addForm.validateFields().then((values) => {
      createModel(values)
        .then((newModel) => {
          message.success(`模型「${newModel.name}」已创建`);
          setAddModalOpen(false);
          addForm.resetFields();
          loadModels();
        })
        .catch((err) => message.error('创建失败: ' + err.message));
    });
  };

  const providerOptions = providers.map((p) => ({
    value: p.id,
    label: p.name,
  }));

  const columns: ColumnsType<ModelItem> = [
    {
      title: '模型名称',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: '版本',
      dataIndex: 'version',
      key: 'version',
      render: (v) => <VersionTag version={v} />,
    },
    {
      title: '供应商',
      dataIndex: 'provider',
      key: 'provider',
      render: (text) => <span style={{ color: '#4A5068' }}>{text}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: '今日调用',
      dataIndex: 'todayCalls',
      key: 'todayCalls',
      sorter: (a, b) => a.todayCalls - b.todayCalls,
      render: (val) => <span style={{ fontVariantNumeric: 'tabular-nums' as const }}>{val.toLocaleString()}</span>,
    },
    {
      title: '平均延迟',
      dataIndex: 'avgLatency',
      key: 'avgLatency',
      render: (val) => {
        if (val === null) return <span style={{ color: '#DC2626', fontFamily: '"JetBrains Mono", monospace' }}>—</span>;
        const isSlow = val > 50;
        return (
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: isSlow ? '#D97706' : undefined }}>
            {val}ms
          </span>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <a style={{ color: '#4A5068', cursor: 'pointer' }} onClick={() => navigate('/models/detail')}>
          详情
        </a>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>模型管理</h1>
          <div className="page-desc">管理和监控所有接入的 AI 模型</div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModalOpen(true)}>添加模型</Button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Search
          placeholder="搜索模型名称..."
          allowClear
          style={{ width: 280 }}
          onSearch={handleSearch}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ width: 140 }}
          options={[
            { value: 'all', label: '全部状态' },
            { value: 'online', label: 'Online' },
            { value: 'degraded', label: 'Degraded' },
            { value: 'offline', label: 'Offline' },
            { value: 'processing', label: 'Processing' },
            { value: 'paused', label: 'Paused' },
          ]}
        />
        <Select
          value={vendorFilter}
          onChange={setVendorFilter}
          style={{ width: 140 }}
          options={[
            { value: 'all', label: '全部供应商' },
            { value: 'OpenAI', label: 'OpenAI' },
            { value: 'Anthropic', label: 'Anthropic' },
            { value: 'Google', label: 'Google' },
            { value: 'Meta', label: 'Meta' },
            { value: 'Mistral', label: 'Mistral' },
          ]}
        />
        <span style={{ marginLeft: 'auto', fontSize: 13, color: '#4A5068' }}>
          共 {models.length} 个模型
        </span>
      </div>

      <Card style={{ padding: 0 }} bodyStyle={{ padding: 0 }}>
        <Table
          columns={columns}
          dataSource={models}
          rowKey="id"
          loading={loading}
          pagination={{
            total: models.length,
            pageSize: 8,
            showTotal: (total, range) => `显示 ${range[0]}-${range[1]} / 共 ${total} 条`,
          }}
          size="middle"
        />
      </Card>

      {/* Add Model Modal */}
      <Modal
        title="添加模型"
        open={addModalOpen}
        onOk={handleAddModel}
        onCancel={() => { setAddModalOpen(false); addForm.resetFields(); }}
        okText="创建模型"
        cancelText="取消"
        width={560}
      >
        <Form form={addForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="模型名称" name="name" rules={[{ required: true, message: '请输入模型名称' }]}>
            <Input placeholder="例如：GPT-4o、Claude 3.5 Sonnet" />
          </Form.Item>
          <Form.Item label="Provider" name="providerId" rules={[{ required: true, message: '请选择 Provider' }]}>
            <Select placeholder="选择所属 Provider" options={providerOptions} />
          </Form.Item>
          <Form.Item label="版本" name="version" initialValue="v1.0.0">
            <Input placeholder="v1.0.0" />
          </Form.Item>
          <Form.Item label="上下文窗口" name="contextWindow">
            <Input placeholder="例如：128K tokens" />
          </Form.Item>
          <Form.Item label="模型类型" name="modelType">
            <Select placeholder="选择模型类型" allowClear>
              <Select.Option value="llm">大语言模型 (LLM)</Select.Option>
              <Select.Option value="multimodal">多模态大语言模型</Select.Option>
              <Select.Option value="embedding">嵌入模型 (Embedding)</Select.Option>
              <Select.Option value="vision">视觉模型</Select.Option>
              <Select.Option value="audio">语音模型</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="输入定价 ($/1M tokens)" name="pricingInput">
            <InputNumber style={{ width: '100%' }} min={0} precision={4} placeholder="0" />
          </Form.Item>
          <Form.Item label="输出定价 ($/1M tokens)" name="pricingOutput">
            <InputNumber style={{ width: '100%' }} min={0} precision={4} placeholder="0" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
