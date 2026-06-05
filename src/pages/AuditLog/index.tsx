import { useState, useEffect, useCallback } from 'react';
import { Card, Table, Input, Select, Button, Space, Tag, Spin, message } from 'antd';
import { ExportOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import StatusBadge from '../../components/StatusBadge';
import { fetchAuditLogs, exportAuditLogs } from '../../api/client';
import type { AuditLogItem } from '../../api/client';

const { Search } = Input;

const levelMap: Record<string, { text: string; status: 'critical' | 'warning' | 'info' }> = {
  critical: { text: '严重', status: 'critical' },
  warning: { text: '告警', status: 'warning' },
  info: { text: '信息', status: 'info' },
};

export default function AuditLog() {
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [eventTypeFilter, setEventTypeFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState('');
  const [startDate, setStartDate] = useState('2025-07-01');
  const [endDate, setEndDate] = useState('2025-07-09');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);

  const loadLogs = useCallback(
    (overrides?: Record<string, string>) => {
      setLoading(true);
      const params: Record<string, string> = {
        page: String(page),
        pageSize: String(pageSize),
        ...(eventTypeFilter !== 'all' && { eventType: eventTypeFilter }),
        ...(levelFilter !== 'all' && { level: levelFilter }),
        ...(searchText && { search: searchText }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
        ...(overrides),
      };
      fetchAuditLogs(params)
        .then((res) => {
          setLogs(res.data);
          setTotal(res.pagination.total);
        })
        .catch((err) => message.error('加载审计日志失败: ' + err.message))
        .finally(() => setLoading(false));
    },
    [eventTypeFilter, levelFilter, searchText, startDate, endDate, page, pageSize],
  );

  useEffect(() => {
    loadLogs();
  }, [eventTypeFilter, levelFilter, page, pageSize]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPage(1);
    loadLogs({ search: value, page: '1' });
  };

  const handleExport = () => {
    const params: Record<string, string> = {
      ...(eventTypeFilter !== 'all' && { eventType: eventTypeFilter }),
      ...(levelFilter !== 'all' && { level: levelFilter }),
      ...(searchText && { search: searchText }),
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    };
    exportAuditLogs(params)
      .then((csv) => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `audit-logs-${startDate || 'all'}-${endDate || 'all'}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        message.success('导出成功');
      })
      .catch((err) => message.error('导出失败: ' + err.message));
  };

  const handleTableChange = (pagination: { current?: number; pageSize?: number }) => {
    if (pagination.current && pagination.current !== page) {
      setPage(pagination.current);
    }
    if (pagination.pageSize && pagination.pageSize !== pageSize) {
      setPageSize(pagination.pageSize);
      setPage(1);
    }
  };

  const columns: ColumnsType<AuditLogItem> = [
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
      width: 170,
      render: (text) => <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: '#4A5068' }}>{text}</span>,
    },
    {
      title: '事件类型',
      dataIndex: 'eventType',
      key: 'eventType',
      width: 100,
      render: (type: string) => {
        const colors: Record<string, string> = { 'API 调用': 'blue', '配置变更': 'orange', '认证事件': 'red', '数据访问': 'green', '权限变更': 'purple', 'Provider 操作': 'cyan' };
        return <Tag color={colors[type] || 'default'}>{type}</Tag>;
      },
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      width: 80,
      render: (level: string) => {
        const cfg = levelMap[level];
        return cfg ? <StatusBadge status={cfg.status} /> : <span>{level}</span>;
      },
    },
    {
      title: '操作人',
      dataIndex: 'operator',
      key: 'operator',
      width: 170,
      render: (text) => <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>{text}</span>,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (text, record) => (
        <div>
          <span style={{ color: '#1A1D2E' }}>{text}</span>
          {record.model && <Tag style={{ marginLeft: 8, fontSize: 11 }}>{record.model}</Tag>}
        </div>
      ),
    },
    {
      title: 'IP 地址',
      dataIndex: 'ip',
      key: 'ip',
      width: 130,
      render: (text) => <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: '#4A5068' }}>{text}</span>,
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>审计日志</h1>
          <div className="page-desc">请求/响应摘要、IP 溯源、日志检索导出 (P0-06)</div>
        </div>
        <Button icon={<ExportOutlined />} onClick={handleExport}>导出日志</Button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Space>
          <Input placeholder="开始日期" style={{ width: 130 }} value={startDate} onChange={(e) => { setStartDate(e.target.value); setPage(1); }} />
          <span style={{ color: '#4A5068' }}>至</span>
          <Input placeholder="结束日期" style={{ width: 130 }} value={endDate} onChange={(e) => { setEndDate(e.target.value); setPage(1); }} />
        </Space>
        <Select value={eventTypeFilter} onChange={(v) => { setEventTypeFilter(v); setPage(1); }} style={{ width: 130 }}
          options={[
            { value: 'all', label: '全部事件类型' },
            { value: 'API 调用', label: 'API 调用' },
            { value: '配置变更', label: '配置变更' },
            { value: '认证事件', label: '认证事件' },
            { value: '数据访问', label: '数据访问' },
            { value: '权限变更', label: '权限变更' },
            { value: 'Provider 操作', label: 'Provider 操作' },
          ]}
        />
        <Select value={levelFilter} onChange={(v) => { setLevelFilter(v); setPage(1); }} style={{ width: 110 }}
          options={[
            { value: 'all', label: '全部级别' },
            { value: 'critical', label: '严重' },
            { value: 'warning', label: '告警' },
            { value: 'info', label: '信息' },
          ]}
        />
        <Search placeholder="搜索操作人/IP/描述..." allowClear style={{ width: 240 }}
          onSearch={handleSearch} onChange={(e) => setSearchText(e.target.value)} />
      </div>

      <Card bodyStyle={{ padding: 0 }}>
        <Table
          columns={columns}
          dataSource={logs}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: total,
            showTotal: (t, range) => `显示 ${range[0]}-${range[1]} / 共 ${t} 条`,
          }}
          onChange={handleTableChange}
          size="middle"
        />
      </Card>
    </div>
  );
}
