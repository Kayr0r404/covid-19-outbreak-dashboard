import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatNumber } from './metrics';

function BarChart({
  data,
  label = 'Bar chart',
  height = 400,
  valueKey = 'value',
  name = 'Value',
  fill = '#457b9d',
  xAxisLabel = 'Date',
  yAxisLabel,
}) {
  const bars = (data ?? [])
    .map((d) => ({
      ...d,
      label: String(d.label ?? ''),
      value: Number(d[valueKey]),
    }))
    .filter((d) => d.label && Number.isFinite(d.value));

  if (bars.length === 0) {
    return <p className="bar-chart-empty">No data available.</p>;
  }

  return (
    <div className="chart-figure">
      <div
        className="bar-chart"
        role="img"
        aria-label={`${label} bar chart`}
        style={{ width: '100%', height }}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
          <RechartsBarChart data={bars} margin={{ top: 24, right: 24, bottom: 60, left: 16 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 12 }}
              height={56}
              label={{ value: xAxisLabel, position: 'insideBottom', offset: -12 }}
            />
            <YAxis
              tickFormatter={(value) => formatNumber(value)}
              tick={{ fontSize: 12 }}
              width={88}
              label={{ value: yAxisLabel ?? name, angle: -90, position: 'insideLeft', offset: 12, dy: 72 }}
            />
            <Tooltip
              formatter={(value) => formatNumber(value)}
              labelFormatter={(labelValue) => labelValue}
            />
            <Bar dataKey="value" name={name} fill={fill} isAnimationActive={false} />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend outside the graph box */}
      <div className="chart-legend" aria-label="Legend">
        <span className="chart-legend-item">
          <span
            className="chart-legend-swatch"
            style={{ backgroundColor: fill }}
            aria-hidden="true"
          />
          {name}
        </span>
      </div>
    </div>
  );
}

export default BarChart;
