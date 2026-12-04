import { useEffect, useState } from 'react';
import './App.css';
import LineChart from './LineChart';
import BarChart from './BarChart';
import MetricCards from './MetricCards';
import {
  getDailyNewCases,
  getLatestMetrics,
  sortByDate,
} from './metrics';

const DATA_URL = `${process.env.PUBLIC_URL}/data/covid-19.json`;

function App() {
  const [covidData, setCovidData] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(DATA_URL);
        if (!response.ok) {
          throw new Error(`Failed to load data (HTTP ${response.status})`);
        }

        const json = await response.json();

        // Console logs show the loaded data.
        console.log('COVID-19 JSON loaded in browser:', json);
        console.log('Source:', json.source, '| Period:', json.period);

        const countries = json.countries ?? [];
        console.log('Number of countries:', countries.length);
        console.log('Countries:', countries.map((c) => c.country));

        if (cancelled) return;

        setCovidData(json);

        // Populate the country selector with a sensible default.
        if (countries.length > 0) {
          const first = countries[0];
          setSelectedCountry(first.country);
          console.log(`Selected country: ${first.country}`, first.data);
        }
      } catch (err) {
        console.error('Error loading COVID-19 data:', err);
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const countries = covidData?.countries ?? [];
  const activeCountry =
    countries.find((c) => c.country === selectedCountry) ?? countries[0];

  const sortedData = activeCountry ? sortByDate(activeCountry.data) : [];
  const metrics = getLatestMetrics(activeCountry);

  // Daily new confirmed cases, calculated from cumulative data.
  // Sparse datasets are not expanded with invented missing days.
  const dailyNewCases = getDailyNewCases(sortedData).map((point) => ({
    label: point.date,
    value: point.dailyNewCases,
    newCases: point.newCases,
    previousDate: point.previousDate,
    daysSincePreviousRecordedDate: point.daysSincePreviousRecordedDate,
  }));

  function handleCountryChange(event) {
    const country = event.target.value;
    setSelectedCountry(country);
    const countryData = countries.find((c) => c.country === country);
    // Console logs show data for the selected country.
    console.log(`Selected country: ${country}`, countryData?.data ?? []);
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>COVID-19 Outbreak Dashboard</h1>
      </header>

      <main className="App-main">
        {loading && <p>Loading data…</p>}
        {error && <p role="alert">Error: {error}</p>}

        {covidData && (
          <>
            <p className="data-source">
              Source: {covidData.source}
              {covidData.period ? ` · Period: ${covidData.period}` : ''}
            </p>

            <div className="controls">
              <label htmlFor="country-selector">Country</label>
              <select
                id="country-selector"
                value={selectedCountry}
                onChange={handleCountryChange}
              >
                {countries.map((c) => (
                  <option key={c.code ?? c.country} value={c.country}>
                    {c.country}
                  </option>
                ))}
              </select>
            </div>

            {activeCountry && (
              <>
                <MetricCards metrics={metrics} />

                <div className="chart-grid">
                  <section className="chart-section">
                    <h2>Cumulative trends : {activeCountry.country}</h2>
                    <LineChart
                      data={sortedData}
                      label={`Cumulative trends for ${activeCountry.country}`}
                    />
                  </section>

                  <section className="chart-section">
                    <h2>Daily new cases : {activeCountry.country}</h2>
                    <BarChart
                      data={dailyNewCases}
                      label={`Daily new confirmed cases for ${activeCountry.country}`}
                      name="Daily new confirmed cases"
                      fill="#457b9d"
                    />
                    <p className="chart-note">
                      Bar = new confirmed cases ÷ calendar days since previous recorded date.
                      Missing dates are not invented; first recorded date has no bar.
                    </p>
                  </section>
                </div>

              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
