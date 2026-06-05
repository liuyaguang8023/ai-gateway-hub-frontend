interface LineChartProps {
  data: number[];
  labels: string[];
  width?: number;
  height?: number;
  color?: string;
  areaColor?: string;
  showDots?: boolean;
  yLabels?: string[];
  referenceData?: number[];
  referenceColor?: string;
  highlightIndex?: number;
}

export default function LineChart({
  data,
  labels,
  width = 600,
  height = 220,
  color = '#0066FF',
  areaColor = '#0066FF',
  showDots = true,
  yLabels,
  referenceData,
  referenceColor = '#9CA3AF',
  highlightIndex,
}: LineChartProps) {
  const padding = { top: 20, right: 20, bottom: 25, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxVal = Math.max(...data, ...(referenceData || []));
  const minVal = Math.min(...data, ...(referenceData || []), 0);
  const range = maxVal - minVal || 1;

  const toX = (i: number) => padding.left + (i / (data.length - 1)) * chartW;
  const toY = (v: number) => padding.top + chartH - ((v - minVal) / range) * chartH;

  const linePoints = data.map((v, i) => `${toX(i)},${toY(v)}`).join(' ');
  const areaPoints = `${padding.left},${padding.top + chartH} ${linePoints} ${toX(data.length - 1)},${padding.top + chartH}`;
  const refPoints = referenceData?.map((v, i) => `${toX(i)},${toY(v)}`).join(' ');

  const yTicks = yLabels || Array.from({ length: 5 }, (_, i) => {
    const val = Math.round(minVal + (range * i) / 4);
    return val >= 1000 ? `${(val / 1000).toFixed(0)}K` : String(val);
  });

  const gradientId = `lineGrad-${color.slice(1)}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={areaColor} stopOpacity="0.15" />
          <stop offset="100%" stopColor={areaColor} stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {/* Grid lines & Y labels */}
      {yTicks.map((label, i) => {
        const y = padding.top + (chartH * i) / (yTicks.length - 1);
        return (
          <g key={`y-${i}`}>
            <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="#F0F1F5" strokeWidth="1" />
            <text x={padding.left - 5} y={y + 4} textAnchor="end" fill="#6B7280" fontSize="11" fontFamily="Inter, sans-serif">
              {label}
            </text>
          </g>
        );
      })}

      {/* X labels */}
      {labels.map((label, i) => (
        <text key={`x-${i}`} x={toX(i)} y={height - 4} textAnchor="middle" fill="#6B7280" fontSize="11" fontFamily="Inter, sans-serif">
          {label}
        </text>
      ))}

      {/* Area */}
      <polygon points={areaPoints} fill={`url(#${gradientId})`} />

      {/* Reference line */}
      {refPoints && (
        <polyline points={refPoints} fill="none" stroke={referenceColor} strokeWidth="1.5" strokeDasharray="4,3" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {/* Main line */}
      <polyline points={linePoints} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Dots */}
      {showDots && data.map((v, i) => {
        const isHighlight = highlightIndex !== undefined && i === highlightIndex;
        return (
          <circle
            key={`dot-${i}`}
            cx={toX(i)}
            cy={toY(v)}
            r={isHighlight ? 4 : 3}
            fill={color}
            {...(isHighlight ? { stroke: '#FFFFFF', strokeWidth: 2 } : {})}
          />
        );
      })}

      {/* Highlight tooltip */}
      {highlightIndex !== undefined && data[highlightIndex] !== undefined && (
        <g transform={`translate(${toX(highlightIndex)}, ${toY(data[highlightIndex]) - 27})`}>
          <rect x="-45" y="-16" width="90" height="30" rx="6" fill="#FFFFFF" stroke="#E2E5EC" strokeWidth="1" />
          <text x="0" y="2" textAnchor="middle" fill="#1A1D2E" fontSize="12" fontWeight="600" fontFamily="Inter, monospace">
            {data[highlightIndex].toLocaleString()}
          </text>
        </g>
      )}
    </svg>
  );
}
