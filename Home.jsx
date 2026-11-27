import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './home.css';

const TRACKERS = [
  {
    to: '/hotel',
    title: 'Hotel tracker',
    text: 'Know what every room earns and where the money goes.',
    items: [
      'Occupancy, ADR and RevPAR',
      'Daily performance and booking pickup',
      'Forecast to year end',
      'Budget vs actual, housekeeping and labor',
      'Profit view with GOP and GOPPAR',
    ],
    cta: 'Open the hotel tracker',
  },
  {
    to: '/restaurant',
    title: 'Restaurant tracker',
    text: 'Know which dishes earn money and where food cost leaks.',
    items: [
      'Daily sales with weekday forecast',
      'Recipe costing and menu profitability',
      'Inventory and purchasing with low-stock alerts',
      'Food, beverage and labor cost against targets',
      'Budget vs actual and operating profit',
    ],
    cta: 'Open the restaurant tracker',
  },
];

export default function Home() {
  useEffect(() => {
    document.title = 'StayMetric Trackers';
  }, []);

  return (
    <div className="sm-home">
      <header className="h-head">
        <div className="h-wrap h-nav">
          <span className="h-logo">
            <span className="h-mark" aria-hidden="true"><i /><i /><i /></span>
            StayMetric
          </span>
        </div>
      </header>
      <main className="h-wrap">
        <h1>Choose your tracker</h1>
        <p className="h-lead">
          Enter your numbers and everything is calculated for you. Download Excel, PDF or CSV reports for any month.
        </p>
        <div className="h-grid">
          {TRACKERS.map((t) => (
            <section className="h-card" key={t.to}>
              <h2>{t.title}</h2>
              <p className="h-muted">{t.text}</p>
              <ul>
                {t.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
              <Link className="h-btn" to={t.to}>{t.cta}</Link>
            </section>
          ))}
        </div>
        <p className="h-note">
          Your numbers are saved in this browser only. Use the backup option inside each tracker to keep a copy or move to another device.
        </p>
      </main>
    </div>
  );
}
