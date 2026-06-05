interface ProgressBarProps {
  percent: number;
  color?: string;
  height?: number;
}

export default function ProgressBar({ percent, color = '#0066FF', height = 8 }: ProgressBarProps) {
  return (
    <div
      style={{
        width: '100%',
        height,
        background: '#F0F1F5',
        borderRadius: height / 2,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${Math.min(percent, 100)}%`,
          background: color,
          borderRadius: height / 2,
          transition: 'width 250ms ease-out',
        }}
      />
    </div>
  );
}
