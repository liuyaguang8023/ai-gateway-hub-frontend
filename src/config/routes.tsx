import type { MenuDataItem } from '@ant-design/pro-components';
import {
  DashboardOutlined,
  ClusterOutlined,
  DollarOutlined,
  KeyOutlined,
  AuditOutlined,
  SettingOutlined,
  NodeIndexOutlined,
  FundOutlined,
  SafetyCertificateOutlined,
  LockOutlined,
  TeamOutlined,
  BellOutlined,
  CloudServerOutlined,
  FileTextOutlined,
} from '@ant-design/icons';

export const menuData: MenuDataItem[] = [
  // ===== 🏠 工作台 =====
  {
    path: '/dashboard',
    name: '工作台',
    icon: <DashboardOutlined />,
  },

  // ===== 🤖 AI模型管理 =====
  {
    name: 'AI模型管理',
    key: 'ai-mgmt',
    icon: null,
    children: [
      {
        path: '/providers',
        name: 'Provider 配置',
        icon: <CloudServerOutlined />,
      },
      {
        path: '/models',
        name: '模型目录',
        icon: <ClusterOutlined />,
      },
      {
        path: '/routing',
        name: '路由策略',
        icon: <NodeIndexOutlined />,
      },
    ],
  },

  // ===== 💰 成本中心 =====
  {
    name: '成本中心',
    key: 'cost',
    icon: null,
    children: [
      {
        path: '/cost-center',
        name: '成本总览',
        icon: <DollarOutlined />,
      },
      {
        path: '/budget',
        name: '预算管理',
        icon: <FundOutlined />,
        disabled: true,
        extra: <span className="coming-soon-tag">v1.1</span>,
      },
      {
        path: '/reports',
        name: '部门报告',
        icon: <FileTextOutlined />,
        disabled: true,
        extra: <span className="coming-soon-tag">v1.1</span>,
      },
    ],
  },

  // ===== 🔒 安全合规 =====
  {
    name: '安全合规',
    key: 'security',
    icon: null,
    children: [
      {
        path: '/audit-log',
        name: '审计日志',
        icon: <AuditOutlined />,
      },
      {
        path: '/compliance',
        name: '合规策略',
        icon: <SafetyCertificateOutlined />,
        disabled: true,
        extra: <span className="coming-soon-tag">v1.2</span>,
      },
      {
        path: '/sensitive-data',
        name: '敏感数据检测',
        icon: <LockOutlined />,
        disabled: true,
        extra: <span className="coming-soon-tag">v1.3</span>,
      },
    ],
  },

  // ===== ⚙️ 系统设置 =====
  {
    name: '系统设置',
    key: 'system',
    icon: null,
    children: [
      {
        path: '/organization',
        name: '组织与成员',
        icon: <TeamOutlined />,
      },
      {
        path: '/api-keys',
        name: 'API Key 管理',
        icon: <KeyOutlined />,
      },
      {
        path: '/settings',
        name: '通用设置',
        icon: <SettingOutlined />,
      },
      {
        path: '/notifications',
        name: '通知设置',
        icon: <BellOutlined />,
        disabled: true,
        extra: <span className="coming-soon-tag">v1.1</span>,
      },
    ],
  },
];

export const breadcrumbMap: Record<string, string> = {
  '/dashboard': '工作台',
  '/providers': 'AI模型管理 / Provider 配置',
  '/models': 'AI模型管理 / 模型目录',
  '/models/detail': 'AI模型管理 / 模型目录 / GPT-4o',
  '/routing': 'AI模型管理 / 路由策略',
  '/cost-center': '成本中心 / 成本总览',
  '/budget': '成本中心 / 预算管理',
  '/reports': '成本中心 / 部门报告',
  '/audit-log': '安全合规 / 审计日志',
  '/compliance': '安全合规 / 合规策略',
  '/sensitive-data': '安全合规 / 敏感数据检测',
  '/organization': '系统设置 / 组织与成员',
  '/api-keys': '系统设置 / API Key 管理',
  '/settings': '系统设置 / 通用设置',
};
