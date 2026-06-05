import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { ProLayout } from '@ant-design/pro-components';
import { Badge, Avatar, Dropdown, theme as antTheme } from 'antd';
import {
  SearchOutlined,
  BellOutlined,
  SunOutlined,
  MoonOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { menuData } from '../config/routes';
import { useAuth } from '../api/auth-context';

interface BasicLayoutProps {
  isDark: boolean;
  onThemeToggle: () => void;
}

export default function BasicLayout({ isDark, onThemeToggle }: BasicLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [pathname, setPathname] = useState(location.pathname);
  const { token } = antTheme.useToken();
  const { user, logout } = useAuth();

  useEffect(() => {
    setPathname(location.pathname);
  }, [location.pathname]);

  const handleMenuClick = (e: { key: string }) => {
    if (e.key === 'profile') {
      navigate('/settings');
    } else if (e.key === 'logout') {
      logout();
    }
  };

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人设置' },
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ];

  return (
    <ProLayout
      title="AI Gateway Hub"
      logo={
        <div style={{
          width: 28,
          height: 28,
          background: token.colorPrimary,
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width={16} height={16}>
            <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
      }
      route={{ children: menuData }}
      location={{ pathname }}
      menu={{
        defaultOpenAll: true,
        hideMenuWhenCollapsed: false,
      }}
      menuDataRender={() => menuData}
      menuItemRender={(item, dom) => {
        if (item.disabled) {
          return (
            <div
              style={{ opacity: 0.5, cursor: 'not-allowed', display: 'flex', alignItems: 'center', height: 40, padding: '0 24px' }}
              onClick={(e) => e.stopPropagation()}
            >
              {dom}
              {item.extra}
            </div>
          );
        }
        return (
          <div
            onClick={() => item.path && navigate(item.path)}
            style={{ cursor: 'pointer' }}
          >
            {dom}
          </div>
        );
      }}
      menuExtraRender={() => null}
      siderWidth={220}
      contentStyle={{ padding: 24 }}
      breadcrumbRender={(routers) => {
        return [
          { path: '/', breadcrumbName: 'AI Gateway Hub' },
          ...(routers || []),
        ];
      }}
      actionsRender={() => [
        <div key="search" style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, cursor: 'pointer', color: token.colorTextSecondary }}>
          <SearchOutlined style={{ fontSize: 18 }} />
        </div>,
        <Badge key="notify" dot offset={[-2, 2]}>
          <div style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, cursor: 'pointer', color: token.colorTextSecondary }}>
            <BellOutlined style={{ fontSize: 18 }} />
          </div>
        </Badge>,
        <div
          key="theme"
          onClick={onThemeToggle}
          style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, cursor: 'pointer', color: token.colorTextSecondary }}
          title="切换暗色模式"
        >
          {isDark ? <SunOutlined style={{ fontSize: 18 }} /> : <MoonOutlined style={{ fontSize: 18 }} />}
        </div>,
        <Dropdown key="user" menu={{ items: userMenuItems, onClick: handleMenuClick }} placement="bottomRight">
          <Avatar style={{ backgroundColor: token.colorPrimaryBg, color: token.colorPrimary, cursor: 'pointer', marginLeft: 4 }} size={32}>
            {user?.name?.charAt(0) || 'A'}
          </Avatar>
        </Dropdown>,
      ]}
      headerTitleRender={(logo, title) => (
        <span style={{ fontSize: 15, fontWeight: 600, color: token.colorTextHeading, letterSpacing: '-0.01em' }}>
          {logo}
          {title}
        </span>
      )}
    >
      <Outlet />
    </ProLayout>
  );
}
