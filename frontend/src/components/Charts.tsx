import React, { useState } from 'react';
import { ChartDataPoint } from '../types';

interface ChartProps {
  data: ChartDataPoint[];
  title?: string;
}

// 1. Interactive Bar Chart
export const BarChart: React.FC<ChartProps & { barColor?: string }> = ({
  data,
  barColor = 'rgb(59, 130, 246)',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) return <div className="text-sm text-slate-400">No data available</div>;

  const maxVal = Math.max(...data.map((d) => Number(d.value)), 1);
  const chartHeight = 160;
  const barWidth = 36;
  const barGap = 16;
  const paddingLeft = 40;
  const paddingRight = 10;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = paddingLeft + paddingRight + data.length * (barWidth + barGap);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight + paddingTop + paddingBottom}`}
        className="w-full max-w-full"
        height={chartHeight + paddingTop + paddingBottom}
        width={chartWidth}
      >
        {/* Y Axis Grid Lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = paddingTop + chartHeight * (1 - ratio);
          const gridVal = Math.round(maxVal * ratio);
          return (
            <g key={idx}>
              <line
                x1={paddingLeft}
                y1={y}
                x2={chartWidth - paddingRight}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              <text
                x={paddingLeft - 8}
                y={y + 4}
                className="fill-slate-400 text-[10px] text-right font-medium dark:fill-slate-500"
                textAnchor="end"
              >
                {gridVal}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((item, idx) => {
          const val = Number(item.value);
          const barHeight = (val / maxVal) * chartHeight;
          const x = paddingLeft + idx * (barWidth + barGap) + barGap / 2;
          const y = paddingTop + chartHeight - barHeight;

          return (
            <g
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={4}
                fill={hoveredIdx === idx ? 'rgb(20, 184, 166)' : barColor}
                className="transition-all duration-200"
              />
              
              {/* Tooltip Value */}
              {hoveredIdx === idx && (
                <g>
                  <rect
                    x={x + barWidth / 2 - 25}
                    y={y - 25}
                    width={50}
                    height={20}
                    rx={4}
                    className="fill-slate-800 dark:fill-slate-100"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={y - 12}
                    className="fill-white text-[10px] font-bold text-center dark:fill-slate-900"
                    textAnchor="middle"
                  >
                    {val}
                  </text>
                </g>
              )}

              {/* Label */}
              <text
                x={x + barWidth / 2}
                y={paddingTop + chartHeight + 16}
                className="fill-slate-500 text-[9px] font-semibold dark:fill-slate-400"
                textAnchor="middle"
              >
                {item.name.length > 8 ? `${item.name.substring(0, 6)}..` : item.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// 2. Interactive Donut Chart
export const DonutChart: React.FC<ChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) return <div className="text-sm text-slate-400">No data available</div>;

  const total = data.reduce((sum, item) => sum + Number(item.value), 0);
  const colors = [
    '#3b82f6', // blue
    '#14b8a6', // teal
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // violet
    '#ec4899', // pink
    '#10b981', // emerald
  ];

  let accumulatedAngle = 0;
  const radius = 60;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;
  const size = 180;
  const center = size / 2;

  return (
    <div className="flex flex-col items-center justify-center gap-4 lg:flex-row">
      <div className="relative h-[180px] w-[180px]">
        <svg viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
          {data.map((item, idx) => {
            const val = Number(item.value);
            const percentage = total === 0 ? 0 : val / total;
            const strokeLength = percentage * circumference;
            const strokeOffset = circumference - strokeLength + accumulatedAngle;
            
            accumulatedAngle -= strokeLength;
            const color = colors[idx % colors.length];

            return (
              <circle
                key={idx}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={color}
                strokeWidth={hoveredIdx === idx ? strokeWidth + 3 : strokeWidth}
                strokeDasharray={`${strokeLength} ${circumference - strokeLength}`}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>
        
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
            {hoveredIdx !== null ? data[hoveredIdx].name : 'Total'}
          </span>
          <span className="text-xl font-bold text-slate-800 dark:text-white">
            {hoveredIdx !== null ? Number(data[hoveredIdx].value) : total}
          </span>
        </div>
      </div>

      {/* Legends */}
      <div className="flex w-full max-w-xs flex-col gap-1.5 lg:max-w-[220px]">
        {data.map((item, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-2 rounded px-2 py-1 transition-colors ${
              hoveredIdx === idx ? 'bg-slate-50 dark:bg-slate-800' : ''
            }`}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <div
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: colors[idx % colors.length] }}
            />
            <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
              {item.name} ({item.value})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. Area/Line Chart (for joining trends)
export const LineChart: React.FC<ChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) return <div className="text-sm text-slate-400">No data available</div>;

  const maxVal = Math.max(...data.map((d) => Number(d.value)), 1);
  const chartHeight = 160;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;
  
  const chartWidth = 500;
  const plotWidth = chartWidth - paddingLeft - paddingRight;
  const stepX = plotWidth / (data.length - 1 || 1);

  // Generate Path Points
  const points = data.map((item, idx) => {
    const x = paddingLeft + idx * stepX;
    const y = paddingTop + chartHeight - (Number(item.value) / maxVal) * chartHeight;
    return { x, y, name: item.name, value: item.value };
  });

  // SVG Path strings
  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : '';

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight + paddingTop + paddingBottom}`}
        className="w-full max-w-full"
        height={chartHeight + paddingTop + paddingBottom}
        width={chartWidth}
      >
        {/* Y Axis Grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = paddingTop + chartHeight * (1 - ratio);
          const gridVal = Math.round(maxVal * ratio);
          return (
            <g key={idx}>
              <line
                x1={paddingLeft}
                y1={y}
                x2={chartWidth - paddingRight}
                y2={y}
                className="stroke-slate-100 dark:stroke-slate-800"
                strokeWidth={1}
              />
              <text
                x={paddingLeft - 8}
                y={y + 4}
                className="fill-slate-400 text-[10px] text-right font-medium dark:fill-slate-500"
                textAnchor="end"
              >
                {gridVal}
              </text>
            </g>
          );
        })}

        {/* Area shading */}
        {areaPath && (
          <path
            d={areaPath}
            fill="url(#chartGradient)"
            opacity={0.3}
          />
        )}

        {/* Gradient Definition */}
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(99, 102, 241)" />
            <stop offset="100%" stopColor="rgb(99, 102, 241)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Line */}
        {linePath && (
          <path
            d={linePath}
            fill="transparent"
            stroke="rgb(99, 102, 241)"
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}

        {/* Interaction Points */}
        {points.map((p, idx) => (
          <g
            key={idx}
            className="cursor-pointer"
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {/* Interactive invisible circle for easier hovering */}
            <circle
              cx={p.x}
              cy={p.y}
              r={12}
              fill="transparent"
            />
            {/* Displayed circle dot */}
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === idx ? 6 : 4}
              fill={hoveredIdx === idx ? 'rgb(20, 184, 166)' : 'white'}
              stroke="rgb(99, 102, 241)"
              strokeWidth={2}
              className="transition-all duration-150"
            />
            
            {/* Tooltip on hover */}
            {hoveredIdx === idx && (
              <g>
                <rect
                  x={p.x - 25}
                  y={p.y - 30}
                  width={50}
                  height={20}
                  rx={4}
                  className="fill-slate-800 dark:fill-slate-100"
                />
                <text
                  x={p.x}
                  y={p.y - 17}
                  className="fill-white text-[10px] font-bold text-center dark:fill-slate-900"
                  textAnchor="middle"
                >
                  {p.value}
                </text>
              </g>
            )}

            {/* X Axis Label */}
            <text
              x={p.x}
              y={paddingTop + chartHeight + 16}
              className="fill-slate-500 text-[9px] font-semibold dark:fill-slate-400"
              textAnchor="middle"
            >
              {p.name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
