import { useMemo, useState } from 'react';
import { equityData } from './data/equityData';
import { calculateEquity, currency, displayDate, number } from './lib/equity';
import './styles.css';

const navItems = ['Overview', 'Grants', 'Vesting schedule', 'Transactions'];
const icons = { granted: '◈', vested: '✓', unvested: '◔', available: '↗', sold: '−' };

function Metric({ label, value, note, tone = 'blue', icon }) {
  return <article className="metric"><span className={`metric-icon ${tone}`}>{icons[icon]}</span><div><p>{label}</p><strong>{value}</strong><small>{note}</small></div></article>;
}

function EmptyState() { return <div className="empty"><span>⌑</span><div><strong>No transactions yet</strong><p>Your equity transactions will appear here.</p></div></div>; }

export default function App() {
  const [price, setPrice] = useState(equityData.award.sharePrice);
  const [viewState, setViewState] = useState('ready');
  const equity = useMemo(() => calculateEquity(equityData, price), [price]);
  const { award, employee } = equityData;
  if (viewState === 'loading') return <main className="state-screen" aria-live="polite"><div className="spinner" />Loading equity data…</main>;
  if (viewState === 'error') return <main className="state-screen"><h1>We couldn’t load your equity data</h1><p>This is a demonstration error state. No account data is connected.</p><button onClick={() => setViewState('ready')}>Try again</button></main>;
  return <div className="app-shell">
    <aside><a className="brand" href="#overview" aria-label="Equity overview home"><i>◆</i></a><nav>{navItems.map((item, index) => <a className={index === 0 ? 'active' : ''} href={`#${item.toLowerCase().replaceAll(' ', '-')}`} key={item}>{item}</a>)}</nav><p>Fictional demo</p></aside>
    <main>
      <header><div><p className="eyebrow">Equity</p><h1>Equity overview</h1></div><button className="outline" onClick={() => setViewState('loading')}>Refresh data</button></header>
      <section className="identity" id="overview"><div className="avatar">{employee.initials}</div><div><h2>{employee.name}</h2><p>Demo data — not financial or tax advice</p></div><label className="price">Illustrative share price <input aria-label="Illustrative share price" type="number" min="0" step="0.5" value={price} onChange={(event) => setPrice(Number(event.target.value) || 0)} /><span>USD</span></label></section>
      <section className="metrics" aria-label="Award totals"><Metric label="Total granted" value={number(award.total)} note="Across 1 grant" icon="granted" /><Metric label="Vested" value={number(equity.vested)} note={`${equity.progress}% of total granted`} tone="mint" icon="vested" /><Metric label="Unvested" value={number(equity.unvested)} note="Remaining under vesting" icon="unvested" /><Metric label="Available" value={number(equity.available)} note="Vested and unsold" tone="mint" icon="available" /><Metric label="Sold" value={number(award.sold)} note="No sales recorded" tone="grey" icon="sold" /></section>
      <section className="content-grid"><div className="stack"><section className="panel"><div className="section-title"><div><p className="eyebrow">Grant {award.id}</p><h2>Vesting progress</h2></div><strong className="mint-text">{equity.progress}% vested</strong></div><div className="progress"><span style={{ width: `${equity.progress}%` }} /></div><div className="split"><span>{number(equity.vested)} vested</span><span>{number(equity.unvested)} unvested</span></div><div className="value-row"><div><p>Illustrative vested value</p><strong>{currency(equity.vestedValue)}</strong></div><div><p>Illustrative unvested value</p><strong>{currency(equity.unvestedValue)}</strong></div></div></section>
      <section className="panel" id="vesting-schedule"><div className="section-title"><div><p className="eyebrow">Four annual installments</p><h2>Vesting schedule</h2></div><span className="muted">Grant date {displayDate(award.grantDate)}</span></div><div className="schedule-table" role="table" aria-label="Vesting schedule"><div className="table-row heading" role="row"><span>Date</span><span>RSUs vesting</span><span>Cumulative</span><span>Status</span></div>{equity.schedule.map((event, index) => <div className="table-row" role="row" key={event.date}><span>{displayDate(event.date)}</span><span>{number(event.quantity)}</span><span>{number(equity.schedule.slice(0, index + 1).reduce((sum, item) => sum + item.quantity, 0))}</span><span className={event.status === 'Vested' ? 'status vested' : 'status upcoming'}>{event.status}</span></div>)}</div></section>
      <section className="panel" id="transactions"><div className="section-title"><div><p className="eyebrow">Activity</p><h2>Transaction history</h2></div><span className="muted">0 sales</span></div><EmptyState /></section></div>
      <div className="stack"><section className="panel next"><p className="eyebrow">Next vesting event</p><h2>{number(equity.next.quantity)} RSUs</h2><p className="next-date">on {displayDate(equity.next.date)}</p><hr /><strong>25% of your grant remains after this event</strong><p>The final {number(equity.final.quantity)} RSUs vest on {displayDate(equity.final.date)}.</p><a href="#vesting-schedule" className="primary">View vesting schedule</a></section><section className="panel" id="grants"><p className="eyebrow">Grant details</p><h2>Restricted Stock Units</h2><dl><div><dt>Award ID</dt><dd>{award.id}</dd></div><div><dt>Grant date</dt><dd>{displayDate(award.grantDate)}</dd></div><div><dt>Vesting term</dt><dd>{award.vestingTerm}</dd></div><div><dt>Current value</dt><dd>{currency(equity.vestedValue + equity.unvestedValue)}</dd></div></dl></section><button className="quiet-action" onClick={() => setViewState('error')}>Preview error state</button></div></section>
      <footer>Illustrative values are calculated from local mock data only. They are not a statement of account, financial advice, or tax advice.</footer>
    </main>
  </div>;
}
