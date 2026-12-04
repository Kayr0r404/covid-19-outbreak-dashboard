import { formatNumber } from './metrics';


function MetricCards({ metrics }) {
  const latestDate = metrics?.latestDate;
  const safe = {
    confirmed: metrics?.confirmed ?? 0,
    deaths: metrics?.deaths ?? 0,
    recovered: metrics?.recovered ?? 0,
    active: metrics?.active ?? 0,
  };

  const cards = [
    { key: 'confirmed', title: 'Latest confirmed cases', value: safe.confirmed },
    { key: 'deaths', title: 'Latest deaths', value: safe.deaths },
    { key: 'recovered', title: 'Latest recoveries', value: safe.recovered },
    { key: 'active', title: 'Current active cases', value: safe.active },
  ];

  return (
    <section className="metric-grid" aria-label="COVID-19 key metrics">
      {cards.map((card) => (
        <article
          key={card.key}
          className={`metric-card metric-card--${card.key}`}
          data-testid={`metric-card-${card.key}`}
        >
          <h3 className="metric-card-title">{card.title}</h3>
          <p className="metric-card-value">{formatNumber(card.value)}</p>
          <p className="metric-card-sub">
            {card.key === 'active'
              ? 'Confirmed − deaths − recoveries'
              : latestDate
                ? `Latest recorded: ${latestDate}`
                : 'No data recorded'}
          </p>
        </article>
      ))}
    </section>
  );
}

export default MetricCards;
