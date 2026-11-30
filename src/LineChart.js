// Dependency-free SVG line chart.
// Renders a single metric (default: confirmed cases) over time for one country.
function LineChart({
  data,
  valueKey = 'confirmed',
  label = 'Confirmed cases',
  width = 800,
  height = 400,
}) {
  const points = (data ?? [])
    .map((d) => ({ date: d.date, value: Number(d[valueKey]) }))
    .filter((p) => p.date && Number.isFinite(p.value))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (points.length === 0) {
    return <p className="line-chart-empty">No data available.</p>;
  }

  const margin = { top: 20, right: 30, bottom: 50, left: 70 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const values = points.map((p) => p.value);
  const maxValue = Math.max(...values);
  const minValue = Math.min(0, ...values);
  const valueRange = maxValue - minValue || 1;

  const x = (i) =>
    points.length === 1 ? innerWidth / 2 : (i / (points.length - 1)) * innerWidth;
  const y = (v) => innerHeight - ((v - minValue) / valueRange) * innerHeight;

  const polylinePoints = points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ');

  const yTickCount = 5;
  const yTicks = Array.from(
    { length: yTickCount + 1 },
    (_, i) => minValue + (valueRange * i) / yTickCount
  );

  // Show first, last, and (when present) middle date labels on the x-axis.
  const lastIndex = points.length - 1;
  const middleIndex = Math.floor(lastIndex / 2);

  return (
    <svg
      className="line-chart"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${label} line chart`}
    >
      <g transform={`translate(${margin.left},${margin.top})`}>
        {/* Axes */}
        <line x1={0} y1={innerHeight} x2={innerWidth} y2={innerHeight} stroke="#333" />
        <line x1={0} y1={0} x2={0} y2={innerHeight} stroke="#333" />

        {/* Y gridlines + labels */}
        {yTicks.map((t, i) => (
          <g key={i} transform={`translate(0, ${y(t)})`}>
            <line x1={-5} y1={0} x2={innerWidth} y2={0} stroke="#eee" />
            <text x={-10} y={4} textAnchor="end" fontSize="12" fill="#555">
              {Math.round(t).toLocaleString()}
            </text>
          </g>
        ))}

        {/* X labels */}
        {points.map((p, i) => {
          const show = i === 0 || i === lastIndex || i === middleIndex;
          return show ? (
            <text
              key={`x-${p.date}-${i}`}
              x={x(i)}
              y={innerHeight + 20}
              textAnchor="middle"
              fontSize="12"
              fill="#555"
            >
              {p.date}
            </text>
          ) : null;
        })}

        {/* Axis titles */}
        <text x={innerWidth / 2} y={innerHeight + 42} textAnchor="middle" fontSize="13" fill="#333">
          Date
        </text>
        <text
          transform={`translate(${-55}, ${innerHeight / 2}) rotate(-90)`}
          textAnchor="middle"
          fontSize="13"
          fill="#333"
        >
          {label}
        </text>

        {/* The line */}
        <polyline
          className="line-chart-line"
          fill="none"
          stroke="#e63946"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polylinePoints}
        />

        {/* Data points */}
        {points.map((p, i) => (
          <circle key={`pt-${p.date}-${i}`} cx={x(i)} cy={y(p.value)} r={3} fill="#e63946">
            <title>{`${p.date}: ${p.value.toLocaleString()} ${label}`}</title>
          </circle>
        ))}
      </g>
    </svg>
  );
}

export default LineChart;
