import { useState, useEffect } from 'react';
import { Card, Table, Button, Tag, Switch, message, Spin } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { fetchRoutingRules, type RoutingRule } from '../../api/client';

const strategyLabels: Record<string, string> = {
  weighted: '加权轮询',
  least_connections: '最少连接',
  random: '随机',
  latency_first: '延迟优先',
};

export default function RoutingStrategy() {
  const [data, setData] = useState<RoutingRule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoutingRules()
      .then((rules) => setData(rules))
      .catch((err) => message.error(err.message || '加载路由规则失败'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = (id: string, enabled: boolean) => {
    setData((prev) => prev.map((rule) => (rule.id === id ? { ...rule, enabled: !enabled } : rule)));
    message.success(`规则已${enabled ? '禁用' : '启用'}`);
  };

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
        <Button type="primary" icon={<PlusOutlined />} onClick={() => message.info('添加路由规则（演示）')}>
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
    </div>
  );
}
