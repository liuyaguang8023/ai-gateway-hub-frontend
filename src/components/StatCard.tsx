import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: { direction: 'up' | 'down'; percent: string };
  target?: string;
  accentColor?: 'primary' | 'success' | 'secondary' | 'warning';
  children?: React.ReactNode;
}

export default function StatCard({ label, value, unit, trend, target, accentColor = 'primary', children }: StatCardProps) {
  const accentClass = `stat-accent stat-accent-${accentColor}`;

  return (
    <div style={{ position: 'relative', background: 'var(--ant-color-bg-container, #fff)', border: '1px solid var(--ant-color-border-secondary, #f0f1f5)', borderRadius: 8, padding: '20px 24px' }}>
      <div className={accentClass} />
      <div style={{ fontSize: 13, color: '#4A5068', marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: 'Inter, monospace', fontSize: 36, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#0A0A0F', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
        {value}
        {unit && <span style={{ fontSize: 20, fontWeight: 400, color: '#4A5068' }}>{unit}</span>}
      </div>
      {trend && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, fontSize: 13, fontWeight: 500, color: trend.direction === 'up' ? '#0D9F6E' : '#DC2626' }}>
          {trend.direction === 'up' ? <ArrowUpOutlined style={{ fontSize: 12 }} /> : <ArrowDownOutlined style={{ fontSize: 12 }} />}
          {trend.percent} 较上月
        </div>
      )}
      {children}
      {target && <div style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>{target}</div>}
    </div>
  );
}
