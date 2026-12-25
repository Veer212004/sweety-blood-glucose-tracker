import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api, SLOTS, today } from './api.js';

const TITLES = { daily: 'Daily', 'month-to-date': 'Month to date', monthly: 'Previous month' };
const COLORS = ['#9d174d', '#0f766e', '#b45309', '#4338ca'];

export default function Reports() {
  const [date, setDate] = useState(today);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stale = false;
    setData(null);
    setError('');
    if (!date) return;

    async function load() {
      const reports = await Promise.all(Object.keys(TITLES).map((type) => api(`/reports/${type}?date=${date}`)));
      const { from, to } = reports[1];
      const month = await api(`/readings?from=${from}&to=${to}&limit=200`);
      const days = {};
      for (const r of [...month.data].reverse()) {
        days[r.date] ??= { day: r.date.slice(8) };
        days[r.date][r.slot] = r.value;
      }
      if (!stale) setData({ reports, chart: Object.values(days) });
    }
    load().catch((e) => !stale && setError(e.message));
    return () => { stale = true; };
  }, [date]);

  return (
    <section>
      <label>Selected date<input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      {data && Object.values(TITLES).map((title, i) => {
        const report = data.reports[i];
        return (
          <article key={title}>
            <h2>{title}</h2>
            <p>{report.from === report.to ? report.from : `${report.from} to ${report.to}`}</p>
            {report.count === 0 ? (
              <p>No readings for this period yet.</p>
            ) : (
              <dl>
                <div><dt>Highest</dt><dd>{report.highest}</dd></div>
                <div><dt>Lowest</dt><dd>{report.lowest}</dd></div>
                <div><dt>Average</dt><dd>{report.average.toFixed(1)}</dd></div>
                <div><dt>Readings</dt><dd>{report.count}</dd></div>
              </dl>
            )}
            {report.readings?.map((r) => <p key={r.id}>{SLOTS[r.slot]}: {r.value} mg/dl</p>)}
          </article>
        );
      })}
      {data?.chart.length > 0 && (
        <article>
          <h2>This month’s trend</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.chart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              {Object.entries(SLOTS).map(([key, label], i) => (
                <Line key={key} dataKey={key} name={label} stroke={COLORS[i]} connectNulls />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </article>
      )}
    </section>
  );
}
