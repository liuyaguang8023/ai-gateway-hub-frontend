import { useState, useEffect, useCallback } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, Tag, Space, message, Spin } from 'antd';
import { PlusOutlined, MailOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  fetchOrgMembers,
  inviteMember,
  removeMember,
  fetchPermissions,
  updateMemberRole,
  updateMemberStatus,
  type OrgMember,
  type RolePermission,
} from '../../api/client';

export default function Organization() {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form] = Form.useForm();
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [permissions, setPermissions] = useState<Record<string, RolePermission>>({});
  const [loading, setLoading] = useState(true);

  const loadMembers = useCallback(async () => {
    try {
      const data = await fetchOrgMembers();
      setMembers(data);
    } catch (err: any) {
      message.error(err.message || '加载成员列表失败');
    }
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [perms] = await Promise.all([
        fetchPermissions(),
        loadMembers(),
      ]);
      setPermissions(perms);
    } catch (err: any) {
      message.error(err.message || '加载数据失败');
    } finally {
      setLoading(false);
    }
  }, [loadMembers]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const roleColorMap: Record<string, string> = {
    admin: '#DC2626',
    manager: '#D97706',
    developer: '#0066FF',
    viewer: '#6B7280',
  };

  const roleBgMap: Record<string, string> = {
    admin: '#FEF0F0',
    manager: '#FEF3E2',
    developer: '#E6F0FF',
    viewer: '#F0F1F5',
  };

  const columns: ColumnsType<OrgMember> = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: roleBgMap[record.role] || '#F0F1F5',
            color: roleColorMap[record.role] || '#6B7280',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 600, fontSize: 13,
          }}>
            {text.charAt(0)}
          </div>
          <span style={{ fontWeight: 500 }}>{text}</span>
        </Space>
      ),
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      render: (text) => <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13 }}>{text}</span>,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <span className={`role-badge ${role}`}>{permissions[role]?.label || role}</span>
      ),
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      render: (text) => <span style={{ color: '#4A5068' }}>{text}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const config: Record<string, { color: string; text: string }> = {
          active: { color: '#0D9F6E', text: '活跃' },
          invited: { color: '#D97706', text: '待接受' },
          disabled: { color: '#DC2626', text: '已禁用' },
        };
        const cfg = config[status] || { color: '#6B7280', text: status };
        return <Tag color={cfg.color}>{cfg.text}</Tag>;
      },
    },
    {
      title: '最近活跃',
      dataIndex: 'lastActive',
      key: 'lastActive',
      render: (text) => <span style={{ color: '#4A5068', fontFamily: '"JetBrains Mono", monospace', fontSize: 13 }}>{text}</span>,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size={8}>
          {record.status !== 'disabled' && (
            <Button
              type="text"
              size="small"
              onClick={async () => {
                try {
                  await updateMemberStatus(record.id, 'disabled');
                  message.success(`${record.name} 已禁用`);
                  loadMembers();
                } catch (err: any) {
                  message.error(err.message || '操作失败');
                }
              }}
            >
              禁用
            </Button>
          )}
          {record.status === 'disabled' && (
            <Button
              type="text"
              size="small"
              onClick={async () => {
                try {
                  await updateMemberStatus(record.id, 'active');
                  message.success(`${record.name} 已启用`);
                  loadMembers();
                } catch (err: any) {
                  message.error(err.message || '操作失败');
                }
              }}
            >
              启用
            </Button>
          )}
          <Button
            type="text"
            size="small"
            danger
            onClick={async () => {
              try {
                await removeMember(record.id);
                message.success(`${record.name} 已移除`);
                loadMembers();
              } catch (err: any) {
                message.error(err.message || '移除失败');
              }
            }}
          >
            移除
          </Button>
        </Space>
      ),
    },
  ];

  const handleInvite = async () => {
    try {
      const values = await form.validateFields();
      await inviteMember({
        email: values.email,
        role: values.role,
        department: values.department,
      });
      message.success('邀请已发送');
      setInviteOpen(false);
      form.resetFields();
      loadMembers();
    } catch (err: any) {
      if (err.message && !err.errorFields) {
        message.error(err.message || '邀请失败');
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>组织与成员</h1>
          <div className="page-desc">管理团队成员与 RBAC 权限 (P0-05)</div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setInviteOpen(true)}>
          邀请成员
        </Button>
      </div>

      {/* Role permission matrix */}
      <Spin spinning={loading}>
        <Card title="角色权限矩阵" style={{ marginBottom: 16 }}>
          {Object.keys(permissions).length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {Object.entries(permissions).map(([key, role]) => (
                <div key={key} style={{
                  padding: 16, border: '1px solid #F0F1F5', borderRadius: 8,
                  borderTop: `3px solid ${roleColorMap[key] || '#0066FF'}`,
                }}>
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{role.label}</div>
                  <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 8 }}>{role.desc}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {role.permissions.map((p) => (
                      <div key={p} style={{ fontSize: 13, color: '#4A5068', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ color: '#0D9F6E' }}>&#10003;</span> {p}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 24, color: '#6B7280' }}>暂无权限数据</div>
          )}
        </Card>

        {/* Members Table */}
        <Card style={{ padding: 0 }} bodyStyle={{ padding: 0 }}>
          <Table
            columns={columns}
            dataSource={members}
            rowKey="id"
            pagination={{
              total: members.length,
              pageSize: 10,
              showTotal: (total, range) => `显示 ${range[0]}-${range[1]} / 共 ${total} 人`,
            }}
            size="middle"
          />
        </Card>
      </Spin>

      {/* Invite Modal */}
      <Modal
        title="邀请新成员"
        open={inviteOpen}
        onOk={handleInvite}
        onCancel={() => { setInviteOpen(false); form.resetFields(); }}
        okText="发送邀请"
        cancelText="取消"
        width={480}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="邮箱地址" name="email" rules={[{ required: true, type: 'email', message: '请输入有效邮箱' }]}>
            <Input prefix={<MailOutlined />} placeholder="member@company.com" />
          </Form.Item>
          <Form.Item label="角色" name="role" initialValue="developer">
            <Select>
              {Object.entries(permissions).map(([key, role]) => (
                <Select.Option key={key} value={key}>{role.label} — {role.desc}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="部门" name="department" initialValue="技术部">
            <Select>
              <Select.Option value="技术部">技术部</Select.Option>
              <Select.Option value="研发部">研发部</Select.Option>
              <Select.Option value="产品部">产品部</Select.Option>
              <Select.Option value="数据部">数据部</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
