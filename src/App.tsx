import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntApp, Spin } from 'antd';
import { ProConfigProvider } from '@ant-design/pro-components';
import { lightTheme, darkTheme } from './theme/config';
import { AuthProvider, useAuth } from './api/auth-context';
import BasicLayout from './layouts/BasicLayout';

// Page imports
import LoginPage from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProviderConfig from './pages/ProviderConfig';
import ModelList from './pages/ModelList';
import ModelDetail from './pages/ModelDetail';
import RoutingStrategy from './pages/RoutingStrategy';
import CostCenter from './pages/CostCenter';
import BudgetMgmt from './pages/BudgetMgmt';
import DeptReports from './pages/DeptReports';
import ApiKeyMgmt from './pages/ApiKeyMgmt';
import AuditLog from './pages/AuditLog';
import CompliancePolicy from './pages/CompliancePolicy';
import SensitiveData from './pages/SensitiveData';
import Organization from './pages/Organization';
import Settings from './pages/Settings';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggleTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

function AppContent() {
  const { isLoggedIn, loading } = useAuth();
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('ai-gateway-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    localStorage.setItem('ai-gateway-theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <ProConfigProvider dark={isDark}>
        <ConfigProvider theme={isDark ? darkTheme : lightTheme}>
          <AntApp>
            <Routes>
              <Route element={<BasicLayout isDark={isDark} onThemeToggle={toggleTheme} />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/providers" element={<ProviderConfig />} />
                <Route path="/models" element={<ModelList />} />
                <Route path="/models/detail" element={<ModelDetail />} />
                <Route path="/routing" element={<RoutingStrategy />} />
                <Route path="/cost-center" element={<CostCenter />} />
                <Route path="/budget" element={<BudgetMgmt />} />
                <Route path="/reports" element={<DeptReports />} />
                <Route path="/api-keys" element={<ApiKeyMgmt />} />
                <Route path="/audit-log" element={<AuditLog />} />
                <Route path="/compliance" element={<CompliancePolicy />} />
                <Route path="/sensitive-data" element={<SensitiveData />} />
                <Route path="/organization" element={<Organization />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AntApp>
        </ConfigProvider>
      </ProConfigProvider>
    </ThemeContext.Provider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
