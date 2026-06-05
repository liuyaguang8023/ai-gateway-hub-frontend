interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  width?: number;
  height?: number;
  budgetLine?: number;
  budgetLabel?: string;
}

export default function BarChart({ data, width = 600, height = 220, budgetLine, budgetLabel }: BarChartProps) {
  const maxVal = Math.max(...data.map((d) => d.value), budgetLine || 0);
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingBottom = 20;
  const paddingTop = 20;
  const chartW = width - paddingLeft - paddingRight;
  const chartH = height - paddingTop - paddingBottom;
  const barWidth = Math.min(chartW / data.length / 2, 40);

  const yTicks = 5;
  const yStep = maxVal / (yTicks - 1);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      {/* Grid lines + Y labels */}
      {Array.from({ length: yTicks }).map((_, i) => {
        const yVal = Math.round(yStep * i);
        const y = paddingTop + chartH - (yVal / maxVal) * chartH;
        return (
          <g key={`y-${i}`}>
            <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="#F0F1F5" strokeWidth={1} />
            <text x={paddingLeft - 5} y={y + 4} textAnchor="end" fill="#6B7280" fontSize={11} fontFamily="Inter, sans-serif">
              {yVal >= 1000 ? `${(yVal / 1000).toFixed(0)}K` : yVal}
            </text>
          </g>
        );
      })}

      {/* Bars */}
      {data.map((d, i) => {
        const barH = (d.value / maxVal) * chartH;
        const x = paddingLeft + (chartW / data.length) * i + (chartW / data.length - barWidth) / 2;
        const y = paddingTop + chartH - barH;
        const color = d.color || 'var(--ant-color-primary, #0066FF)';
        return (
          <g key={`bar-${i}`}>
            <rect x={x} y={y} width={barWidth} height={barH} rx={3} fill={color} opacity={0.3 + (i / data.length) * 0.7} />
            <text
              x={x + barWidth / 2}
              y={paddingTop + chartH + 15}
              textAnchor="middle"
              fill="#6B7280"
              fontSize={11}
              fontFamily="Inter, sans-serif"
            >
              {d.label}
            </text>
          </g>
        );
      })}

      {/* Budget line */}
      {budgetLine !== undefined && (
        <g>
          <line x1={paddingLeft} y1={paddingTop + chartH - (budgetLine / maxVal) * chartH} x2={width - paddingRight} y2={paddingTop + chartH - (budgetLine / maxVal) * chartH} stroke="#D97706" strokeWidth={1.5} strokeDasharray="6 4" />
          {budgetLabel && (
            <text x={width - paddingRight + 5} y={paddingTop + chartH - (budgetLine / maxVal) * chartH + 4} fill="#D97706" fontSize={11} fontFamily="Inter, sans-serif">
              {budgetLabel}
            </text>
          )}
        </g>
      )}
    </svg>
  );
}
