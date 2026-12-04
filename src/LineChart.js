import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatNumber, hasFiniteNumber, sortByDate } from './metrics';

const LEGEND_ITEMS = [
  { key: 'confirmed', label: 'Confirmed cases (cumulative)', color: '#457b9d' },
  { key: 'deaths', label: 'Deaths (cumulative)', color: '#e63946' },
  { key: 'recovered', label: 'Recoveries (cumulative)', color: '#2a9d8f' },
];


function LineChart({
  data,
  label = 'COVID-19 trends over time',
  height = 400,
}) {
  const points = sortByDate(data).map((point) => ({
    date: point.date,
    confirmed: hasFiniteNumber(point.confirmed) ? Number(point.confirmed) : null,
    deaths: hasFiniteNumber(point.deaths) ? Number(point.deaths) : null,
    recovered: hasFiniteNumber(point.recovered) ? Number(point.recovered) : null,
  }));

  if (points.length === 0) {
    return <p className="line-chart-empty">No data available.</p>;
  }

  return (
    <div className="chart-figure">
      <div
        className="line-chart"
        role="img"
        aria-label={`${label} line chart`}
        style={{ width: '100%', height }}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
          <RechartsLineChart data={points} margin={{ top: 16, right: 24, bottom: 36, left: 16 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12 }}
              height={56}
              label={{ value: 'Date', position: 'insideBottom', offset: -12 }}
            />
            <YAxis
              tickFormatter={(value) => formatNumber(value)}
              tick={{ fontSize: 12 }}
              width={88}
              label={{ value: 'Cumulative cases', angle: -90, position: 'insideLeft', offset: 12 }}
            />
            <Tooltip formatter={(value) => (value == null ? 'No data' : formatNumber(value))} />
            <Line
              type="monotone"
              dataKey="confirmed"
              name="Confirmed cases (cumulative)"
              stroke="#457b9d"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="deaths"
              name="Deaths (cumulative)"
              stroke="#e63946"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="recovered"
              name="Recoveries (cumulative)"
              stroke="#2a9d8f"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend outside the graph box */}
      <div className="chart-legend" aria-label="Legend">
        {LEGEND_ITEMS.map((item) => (
          <span key={item.key} className="chart-legend-item">
            <span
              className="chart-legend-swatch"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default LineChart;
