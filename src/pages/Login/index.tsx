import { useState } from 'react';
import { Card, Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '../../api/auth-context';

export default function LoginPage() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      await login(values);
      message.success('登录成功');
      // App will auto-switch to main content when isLoggedIn changes
    } catch (err: unknown) {
      message.error(err instanceof Error ? err.message : '登录失败');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0066FF 0%, #5B5FC7 100%)',
    }}>
      <Card style={{ width: 400, borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg, #0066FF, #5B5FC7)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
          }}>
            <span style={{ color: '#fff', fontSize: 28, fontWeight: 700 }}>AG</span>
          </div>
          <h2 style={{ margin: 0, fontSize: 20 }}>AI Gateway Hub</h2>
          <p style={{ color: '#6B7280', marginTop: 4 }}>登录到管理控制台</p>
        </div>
        <Form onFinish={handleSubmit} size="large" initialValues={{ email: 'admin@corp.com', password: 'admin123' }}>
          <Form.Item name="email" rules={[{ required: true, message: '请输入邮箱' }]}>
            <Input prefix={<UserOutlined />} />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              登录
            </Button>
          </Form.Item>
          <div style={{ textAlign: 'center', fontSize: 12, color: '#9CA3AF' }}>
            演示账号: admin@corp.com / admin123
          </div>
        </Form>
      </Card>
    </div>
  );
}
