import { useState, useEffect } from 'react';
import { Card, Input, Select, Button, Switch, Radio, Space, message, Table, Form, Spin, Tooltip } from 'antd';
import { useTheme } from '../../App';
import { fetchSettings, updateSettings, fetchPermissions, type TenantSettings, type RolePermission } from '../../api/client';

interface SettingsTab {
  key: string;
  label: string;
}

const tabs: SettingsTab[] = [
  { key: 'general', label: '通用' },
  { key: 'security', label: '安全' },
  { key: 'permissions', label: '权限管理' },
  { key: 'notification', label: '通知' },
  { key: 'integration', label: '集成' },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [permissions, setPermissions] = useState<Record<string, RolePermission>>({});
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [form] = Form.useForm();
  const { isDark, toggleTheme } = useTheme();

  // Notification preferences — local UI state
  const [notifyModelChange, setNotifyModelChange] = useState(true);
  const [notifyBudget, setNotifyBudget] = useState(true);
  const [notifySecurity, setNotifySecurity] = useState(true);
  const [notifyWeekly, setNotifyWeekly] = useState(false);

  useEffect(() => {
    Promise.all([fetchSettings(), fetchPermissions()])
      .then(([settings, perms]) => {
        setPermissions(perms);
        form.setFieldsValue({
          platformName: settings.platformName,
          defaultLanguage: settings.defaultLanguage,
          timezone: settings.timezone,
          dataRetention: settings.dataRetention,
          force2FA: settings.force2FA,
          autoKeyRotation: settings.autoKeyRotation,
          ipWhitelist: settings.ipWhitelist,
          sensitiveDataDet: settings.sensitiveDataDet,
        });
        setSettingsLoaded(true);
      })
      .catch((err) => message.error(err.message || '加载设置失败'))
      .finally(() => setLoading(false));
  }, [form]);

  const permissionColumns = [
    { title: '角色', dataIndex: 'label', key: 'label', render: (text: string) => <span style={{ fontWeight: 600 }}>{text}</span>, width: 100 },
    { title: '描述', dataIndex: 'desc', key: 'desc', width: 150 },
    {
      title: '权限', dataIndex: 'permissions', key: 'permissions',
      render: (perms: string[]) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {perms.map((p) => <span key={p} style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: '#F0F1F5' }}>{p}</span>)}
        </div>
      ),
    },
  ];

  const renderGeneral = () => (
    <>
      <Card title="基本设置" style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>平台名称</label>
          <Form.Item name="platformName" noStyle><Input style={{ width: 360 }} /></Form.Item>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>默认语言</label>
          <Form.Item name="defaultLanguage" noStyle>
            <Select style={{ width: 360 }} options={[{ value: 'zh-CN', label: '简体中文' }, { value: 'en', label: 'English' }, { value: 'ja', label: '日本語' }]} />
          </Form.Item>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>时区</label>
          <Form.Item name="timezone" noStyle>
            <Select style={{ width: 360 }} options={[{ value: 'Asia/Shanghai', label: 'Asia/Shanghai (UTC+8)' }, { value: 'America/New_York', label: 'America/New_York (UTC-5)' }, { value: 'Europe/London', label: 'Europe/London (UTC+0)' }]} />
          </Form.Item>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>数据保留策略</label>
          <Form.Item name="dataRetention" noStyle>
            <Select style={{ width: 360 }} options={[{ value: '90days', label: '90 天' }, { value: '180days', label: '180 天' }, { value: '365days', label: '365 天' }, { value: 'forever', label: '永久保留' }]} />
          </Form.Item>
          <div style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>超过保留期限的审计日志和调用记录将自动归档</div>
        </div>
      </Card>
      <Card title="外观偏好">
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 8 }}>主题模式</label>
          <Radio.Group value={isDark ? 'dark' : 'light'} onChange={(e) => { if ((e.target.value === 'dark') !== isDark) toggleTheme(); }}>
            <Space direction="vertical">
              <Radio value="light">亮色模式</Radio>
              <Radio value="dark">暗色模式</Radio>
            </Space>
          </Radio.Group>
        </div>
      </Card>
    </>
  );

  const renderSecurity = () => (
    <Card title="安全设置">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>强制两步验证</div>
          <div style={{ fontSize: 13, color: '#4A5068', marginTop: 2 }}>要求所有团队成员启用两步验证</div>
        </div>
        <Form.Item name="force2FA" noStyle valuePropName="checked"><Switch /></Form.Item>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>API Key 自动轮换</div>
          <div style={{ fontSize: 13, color: '#4A5068', marginTop: 2 }}>每 90 天自动提醒轮换 API Key</div>
        </div>
        <Form.Item name="autoKeyRotation" noStyle valuePropName="checked"><Switch /></Form.Item>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>IP 白名单</div>
          <div style={{ fontSize: 13, color: '#4A5068', marginTop: 2 }}>仅允许白名单 IP 访问 API</div>
        </div>
        <Form.Item name="ipWhitelist" noStyle valuePropName="checked"><Switch /></Form.Item>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>敏感数据检测</div>
          <div style={{ fontSize: 13, color: '#4A5068', marginTop: 2 }}>自动检测并拦截包含敏感数据的请求 (v1.3)</div>
        </div>
        <Form.Item name="sensitiveDataDet" noStyle valuePropName="checked"><Switch /></Form.Item>
      </div>
    </Card>
  );

  const renderPermissions = () => (
    <Card title="角色与权限 (P0-05)">
      <Table columns={permissionColumns} dataSource={Object.values(permissions)} rowKey="label" pagination={false} size="middle" />
      <div style={{ fontSize: 13, color: '#6B7280', marginTop: 12 }}>
        <span style={{ marginRight: 4 }}>&#128161;</span> 权限变更请前往 <a href="/organization" style={{ color: '#0066FF' }}>组织与成员</a> 页面进行管理
      </div>
    </Card>
  );

  const renderNotification = () => (
    <Card title="通知偏好">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>模型状态变更</div>
          <div style={{ fontSize: 13, color: '#4A5068', marginTop: 2 }}>模型上线、离线、降级时通知</div>
        </div>
        <Switch checked={notifyModelChange} onChange={setNotifyModelChange} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>预算告警</div>
          <div style={{ fontSize: 13, color: '#4A5068', marginTop: 2 }}>预算使用超过 80% 时通知 (v1.1)</div>
        </div>
        <Switch checked={notifyBudget} onChange={setNotifyBudget} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>安全事件</div>
          <div style={{ fontSize: 13, color: '#4A5068', marginTop: 2 }}>认证失败、异常访问等安全事件</div>
        </div>
        <Switch checked={notifySecurity} onChange={setNotifySecurity} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>周报摘要</div>
          <div style={{ fontSize: 13, color: '#4A5068', marginTop: 2 }}>每周一发送上周 API 调用与成本摘要</div>
        </div>
        <Switch checked={notifyWeekly} onChange={setNotifyWeekly} />
      </div>
    </Card>
  );

  const renderIntegration = () => (
    <Card title="集成配置">
      <div style={{ textAlign: 'center', padding: '48px 24px' }}>
        <div style={{ width: 48, height: 48, margin: '0 auto 16px', color: '#9CA3AF' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
        </div>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>暂无集成配置</h3>
        <p style={{ fontSize: 14, color: '#4A5068', marginBottom: 16 }}>配置外部系统集成以扩展 AI Gateway Hub 的能力</p>
        <Tooltip title="集成功能将在 v1.2 版本上线">
          <Button type="primary" disabled>添加集成</Button>
        </Tooltip>
      </div>
    </Card>
  );

  const tabContent: Record<string, React.ReactNode> = {
    general: renderGeneral(),
    security: renderSecurity(),
    permissions: renderPermissions(),
    notification: renderNotification(),
    integration: renderIntegration(),
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const values = await form.validateFields();
      await updateSettings(values as Record<string, unknown>);
      message.success('设置已保存');
    } catch (err: any) {
      if (err.message && !err.errorFields) {
        message.error(err.message || '保存失败');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form to last saved values by re-fetching
    fetchSettings()
      .then((settings) => {
        form.setFieldsValue({
          platformName: settings.platformName,
          defaultLanguage: settings.defaultLanguage,
          timezone: settings.timezone,
          dataRetention: settings.dataRetention,
          force2FA: settings.force2FA,
          autoKeyRotation: settings.autoKeyRotation,
          ipWhitelist: settings.ipWhitelist,
          sensitiveDataDet: settings.sensitiveDataDet,
        });
        message.info('已重置为上次保存的设置');
      })
      .catch((err) => message.error(err.message || '重置失败'));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>通用设置</h1>
          <div className="page-desc">系统全局配置与偏好设置</div>
        </div>
      </div>

      <Spin spinning={loading}>
        <Form form={form} component={false}>
          <div style={{ display: 'flex', gap: 24 }}>
            <div style={{ width: 200, flexShrink: 0 }}>
              {tabs.map((tab) => (
                <div key={tab.key} onClick={() => setActiveTab(tab.key)}
                  style={{ padding: '8px 12px', fontSize: 14, cursor: 'pointer', borderRadius: 6, transition: 'all 150ms', color: activeTab === tab.key ? '#0066FF' : '#4A5068', fontWeight: activeTab === tab.key ? 600 : 400, background: activeTab === tab.key ? '#E6F0FF' : 'transparent', marginBottom: 2 }}>
                  {tab.label}
                </div>
              ))}
            </div>
            <div style={{ flex: 1 }}>
              {tabContent[activeTab]}
              <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Button onClick={handleCancel}>取消</Button>
                <Button type="primary" onClick={handleSave} loading={saving}>保存设置</Button>
              </div>
            </div>
          </div>
        </Form>
      </Spin>
    </div>
  );
}
