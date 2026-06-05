export type StatusType = 'online' | 'degraded' | 'offline' | 'processing' | 'paused' | 'active' | 'expired' | 'revoked' | 'warning' | 'critical' | 'info';

interface StatusBadgeProps {
  status: StatusType;
}

const statusStyleMap: Record<StatusType, React.CSSProperties> = {
  online: { color: '#0D9F6E', background: '#E6F9F1' },
  degraded: { color: '#D97706', background: '#FEF3E2' },
  offline: { color: '#DC2626', background: '#FEF0F0' },
  processing: { color: '#2563EB', background: '#EBF2FE' },
  paused: { color: '#6B7280', background: '#F0F1F5' },
  active: { color: '#0D9F6E', background: '#E6F9F1' },
  expired: { color: '#6B7280', background: '#F0F1F5' },
  revoked: { color: '#DC2626', background: '#FEF0F0' },
  warning: { color: '#D97706', background: '#FEF3E2' },
  critical: { color: '#DC2626', background: '#FEF0F0' },
  info: { color: '#2563EB', background: '#EBF2FE' },
};

const statusTextMap: Record<StatusType, string> = {
  online: 'Online',
  degraded: 'Degraded',
  offline: 'Offline',
  processing: 'Processing',
  paused: 'Paused',
  active: 'Active',
  expired: 'Expired',
  revoked: 'Revoked',
  warning: 'Warning',
  critical: 'Critical',
  info: 'Info',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const style = statusStyleMap[status] || statusStyleMap.paused;
  const text = statusTextMap[status] || status;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 10px',
        borderRadius: 12,
        fontSize: 12,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        lineHeight: '20px',
        ...style,
      }}
    >
      {text}
    </span>
  );
}
