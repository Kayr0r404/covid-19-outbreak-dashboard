import { useEffect, useState } from 'react';
import './App.css';
import LineChart from './LineChart';

// The JSON data lives in `data/` and is served in the browser from `public/data/`.
const DATA_URL = `${process.env.PUBLIC_URL}/data/covid-19.json`;

function App() {
  const [covidData, setCovidData] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Week 1 (Day 1-3): Setup & Data Loading — load JSON in the browser.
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

            {/* Country selector */}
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

            {/* Week 1 (Day 4-5): Charts — line chart of confirmed cases */}
            {activeCountry && (
              <section className="chart-section">
                <h2>Confirmed cases — {activeCountry.country}</h2>
                <LineChart
                  data={activeCountry.data}
                  valueKey="confirmed"
                  label="Confirmed cases"
                />
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
