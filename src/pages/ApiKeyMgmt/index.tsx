import { useState, useEffect, useCallback } from 'react';
import { Card, Table, Input, Select, Button, Modal, Form, Space, message, Spin, Tooltip } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import StatusBadge from '../../components/StatusBadge';
import KeyDisplay from '../../components/KeyDisplay';
import { fetchApiKeys, createApiKey, rotateApiKey, revokeApiKey, type ApiKeyItem } from '../../api/client';

const { Search } = Input;

export default function ApiKeyMgmt() {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [data, setData] = useState<ApiKeyItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const keys = await fetchApiKeys();
      setData(keys);
    } catch (err: any) {
      message.error(err.message || '加载 API Key 列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = data.filter((k) => {
    if (searchText && !k.name.toLowerCase().includes(searchText.toLowerCase())) return false;
    if (statusFilter !== 'all' && k.status !== statusFilter) return false;
    return true;
  });

  const columns: ColumnsType<ApiKeyItem> = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <span style={{ fontWeight: 500, textDecoration: record.status === 'revoked' ? 'line-through' : undefined, color: record.status === 'revoked' ? '#6B7280' : undefined }}>
          {text}
        </span>
      ),
    },
    {
      title: 'Key',
      dataIndex: 'keyPrefix',
      key: 'key',
      render: (preview, record) => <KeyDisplay fullKey={record.fullKey} preview={preview} />,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text) => <span style={{ color: '#4A5068' }}>{text}</span>,
    },
    {
      title: '过期时间',
      dataIndex: 'expiresAt',
      key: 'expiresAt',
      render: (text) => <span style={{ color: '#4A5068' }}>{text}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size={8}>
          {record.status === 'active' && (
            <>
              <Button
                type="text"
                size="small"
                onClick={() => {
                  const keyText = record.fullKey || record.keyPrefix;
                  navigator.clipboard.writeText(keyText).then(() => message.success('已复制到剪贴板'));
                }}
              >
                复制
              </Button>
              <Button
                type="text"
                size="small"
                onClick={async () => {
                  try {
                    const result = await rotateApiKey(record.id);
                    message.success(`Key 已轮换，新 Key: ${result.fullKey}`);
                    loadData();
                  } catch (err: any) {
                    message.error(err.message || '轮换失败');
                  }
                }}
              >
                轮换
              </Button>
            </>
          )}
          {record.status === 'expired' && (
            <Tooltip title="续期功能将在 v1.1 版本上线">
              <Button type="text" size="small" disabled>续期</Button>
            </Tooltip>
          )}
          {(record.status === 'expired' || record.status === 'revoked') && (
            <Button
              type="text"
              size="small"
              danger
              onClick={async () => {
                try {
                  await revokeApiKey(record.id);
                  message.success('Key 已删除');
                  loadData();
                } catch (err: any) {
                  message.error(err.message || '删除失败');
                }
              }}
            >
              删除
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      await createApiKey({
        name: values.name,
        model: values.model,
        scope: values.scope,
        expiry: values.expiry,
      });
      message.success('API Key 创建成功');
      setModalOpen(false);
      form.resetFields();
      loadData();
    } catch (err: any) {
      if (err.message && !err.errorFields) {
        message.error(err.message || '创建失败');
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>API Key 管理</h1>
          <div className="page-desc">创建和管理 API 访问密钥</div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          创建新 Key
        </Button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Search
          placeholder="搜索 Key 名称..."
          allowClear
          style={{ width: 280 }}
          onSearch={setSearchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ width: 140 }}
          options={[
            { value: 'all', label: '全部状态' },
            { value: 'active', label: 'Active' },
            { value: 'expired', label: 'Expired' },
            { value: 'revoked', label: 'Revoked' },
          ]}
        />
      </div>

      <Card style={{ padding: 0 }} bodyStyle={{ padding: 0 }}>
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={filtered}
            rowKey="id"
            pagination={{
              total: filtered.length,
              pageSize: 5,
              showTotal: (total, range) => `显示 ${range[0]}-${range[1]} / 共 ${total} 条`,
            }}
            size="middle"
          />
        </Spin>
      </Card>

      <Modal
        title="创建新 API Key"
        open={modalOpen}
        onOk={handleCreate}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        okText="创建 Key"
        cancelText="取消"
        width={520}
        confirmLoading={false}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="Key 名称" name="name" rules={[{ required: true, message: '请输入 Key 名称' }]}>
            <Input placeholder="例如：生产环境 Key" />
          </Form.Item>
          <Form.Item label="关联模型" name="model" initialValue="all">
            <Select>
              <Select.Option value="all">全部模型</Select.Option>
              <Select.Option value="gpt4o">GPT-4o</Select.Option>
              <Select.Option value="claude">Claude 3.5 Sonnet</Select.Option>
              <Select.Option value="gemini">Gemini 1.5 Pro</Select.Option>
              <Select.Option value="gpt4turbo">GPT-4 Turbo</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="权限范围" name="scope" initialValue="full">
            <Select>
              <Select.Option value="full">读写（Full Access）</Select.Option>
              <Select.Option value="read">只读（Read Only）</Select.Option>
              <Select.Option value="invoke">仅调用（Invoke Only）</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="过期时间" name="expiry" initialValue="1year">
            <Select>
              <Select.Option value="1year">1 年</Select.Option>
              <Select.Option value="6months">6 个月</Select.Option>
              <Select.Option value="90days">90 天</Select.Option>
              <Select.Option value="never">永不过期</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="备注" name="note">
            <Input.TextArea placeholder="可选：备注此 Key 的用途..." rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
