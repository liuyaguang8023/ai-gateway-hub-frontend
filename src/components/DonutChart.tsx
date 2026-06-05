interface DonutChartProps {
  data: { label: string; value: number; color: string }[];
  centerLabel: string;
  centerSub: string;
  size?: number;
  strokeWidth?: number;
}

export default function DonutChart({ data, centerLabel, centerSub, size = 160, strokeWidth = 24 }: DonutChartProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((sum, d) => sum + d.value, 0);

  let offset = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#F0F1F5" strokeWidth={strokeWidth} />

      {data.map((d) => {
        const dashLength = (d.value / total) * circumference;
        const arc = (
          <circle
            key={d.label}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={d.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${dashLength} ${circumference}`}
            strokeDashoffset={-offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            strokeLinecap="butt"
          />
        );
        offset += dashLength;
        return arc;
      })}

      <text x={size / 2} y={size / 2 - 4} textAnchor="middle" fill="#0A0A0F" fontSize={16} fontWeight={700} fontFamily="Inter, monospace">
        {centerLabel}
      </text>
      <text x={size / 2} y={size / 2 + 14} textAnchor="middle" fill="#6B7280" fontSize={11} fontFamily="Inter, sans-serif">
        {centerSub}
      </text>
    </svg>
  );
}
