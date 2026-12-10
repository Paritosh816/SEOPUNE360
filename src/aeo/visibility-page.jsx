import { useEffect, useState } from 'react';
import './visibility.css';

const defaultBackend = 'https://seopune360-audit-module.vercel.app';
const apiBase = (import.meta.env.VITE_AEO_API_BASE ?? defaultBackend).replace(/\/$/, '');
const historyPrefix = 'seo360.ai-visibility.history.v1:';

function cleanSite(value) {
  let candidate = String(value || '').trim();
  if (!candidate) throw new Error('Enter a website address to begin.');
  if (!/^https?:\/\//i.test(candidate)) candidate = 'https://' + candidate;
  const url = new URL(candidate);
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.')) {
    throw new Error('Enter a valid public website address, such as example.com.');
  }
  return new URL(url.origin + '/');
}

function readHistory(key) {
  try {
    const value = JSON.parse(localStorage.getItem(historyPrefix + key) || '[]');
    return Array.isArray(value) ? value.slice(-12) : [];
  } catch { return []; }
}

function HistoryChart({ items }) {
  if (!items.length) return <div className="visibility-empty">Run a scan to start a progress history on this browser.</div>;
  if (items.length === 1) return <div className="visibility-empty">One scan saved. Run another after making changes to compare readiness.</div>;
  const width = 600, height = 150, pad = 18;
  const points = items.map((item, index) => {
    const x = pad + index * (width - pad * 2) / (items.length - 1);
    const y = height - pad - (Math.max(0, Math.min(100, item.score)) / 100) * (height - pad * 2);
    return x + ',' + y;
  });
  const last = items[items.length - 1];
  const first = items[0];
  const change = last.score - first.score;
  return <div className="visibility-chart-wrap">
    <svg className="visibility-chart" viewBox={'0 0 ' + width + ' ' + height} role="img" aria-label="Readiness score across saved scans">
      <line x1={pad} y1={height-pad} x2={width-pad} y2={height-pad} />
      <line x1={pad} y1={pad} x2={width-pad} y2={pad} />
      <polyline points={points.join(' ')} />
      {points.map((point, index) => <circle key={index} cx={point.split(',')[0]} cy={point.split(',')[1]} r="5" />)}
    </svg>
    <div className="visibility-chart-foot"><span>{new Date(first.at).toLocaleDateString()}</span><strong>{change > 0 ? '+' : ''}{change} points since first saved scan</strong><span>{new Date(last.at).toLocaleDateString()}</span></div>
  </div>;
}

function Status({ value }) {
  return <span className={'visibility-status visibility-status-' + String(value || 'Warning').toLowerCase()}>{value || 'Not verified'}</span>;
}

export default function AeoVisibilityPage() {
  const [site, setSite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [scannedAt, setScannedAt] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prefilled = params.get('site') || '';
    if (prefilled) setSite(prefilled);
    try {
      const url = cleanSite(prefilled);
      const saved = readHistory(url.hostname.replace(/^www\\./, ''));
      setHistory(saved);
    } catch { /* No prefilled website. */ }
  }, []);

  async function runScan(event) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const url = cleanSite(site);
      setSite(url.hostname);
      const response = await fetch(apiBase + '/api/aeo-quick-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteUrl: url.href }),
        signal: AbortSignal.timeout(12000),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.report) throw new Error(data?.error || 'The scan did not return a report. Try again shortly.');
      setReport(data.report);
      setScannedAt(new Date().toISOString());
      const key = url.hostname.toLowerCase().replace(/^www\./, '');
      const saved = readHistory(key);
      const now = new Date().toISOString();
      const next = [...saved, { at: now, score: data.report.scanScore }].slice(-12);
      try { localStorage.setItem(historyPrefix + key, JSON.stringify(next)); } catch { /* Current report remains visible. */ }
      setHistory(next);
      window.history.replaceState({}, '', '/ai-visibility/?site=' + encodeURIComponent(url.hostname));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The scan could not finish.');
    } finally { setBusy(false); }
  }

  const findings = report?.checks || [];
  const flagged = findings.filter(item => item.status !== 'Pass');
  const emailSubject = encodeURIComponent('AEO & GEO visibility review');
  const emailBody = encodeURIComponent('Hello SEOPUNE360, I would like help with an AEO/GEO visibility review.' + (report ? '\nWebsite: ' + report.websiteUrl + '\nReadiness score: ' + report.scanScore + '/100' : ''));

  return <section className="visibility-dashboard section">
    <div className="container">
      <div className="visibility-notice"><span className="visibility-live-dot" /> PRIVATE TEST PAGE <span>·</span> Not indexed by search engines</div>
      <div className="visibility-intro">
        <div><p className="eyebrow">AEO &amp; GEO visibility workspace</p>
          <h2>Track the signals that help answer engines <span>understand your business.</span></h2>
          <p>Run a fresh homepage check, review evidence and fixes, then compare saved readiness scans over time.</p></div>
        <a className="visibility-back" href="/audit/">← Back to website audit</a>
      </div>

      <form className="visibility-scan-form" onSubmit={runScan}>
        <label htmlFor="visibility-site">Website</label>
        <div className="visibility-form-row">
          <input id="visibility-site" type="text" inputMode="url" autoComplete="url" placeholder="example.com" value={site} onChange={e => setSite(e.target.value)} required />
          <button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Run fresh check'}</button>
        </div>
        <p>Checks your public homepage, robots.txt, and llms.txt. No AI answer engine rankings or citations are queried in this scan.</p>
        {error && <p className="visibility-error" role="alert">{error}</p>}
      </form>

      {!report ? <div className="visibility-empty-state">
        <div className="visibility-empty-icon" aria-hidden="true">◎</div>
        <h3>Your report starts with a live check</h3>
        <p>Enter a public website above to see the signals the scanner can verify today. Results will appear here with the checks and suggested fixes.</p>
      </div> : <>
        <div className="visibility-report-heading"><div><p className="eyebrow">Latest measured report</p><h3>{new URL(report.websiteUrl).hostname}</h3><p>Checked {new Date(scannedAt).toLocaleString()}</p></div><span className="visibility-report-type">Homepage readiness · live scan</span></div>
        <div className="visibility-metrics">
          <article className="visibility-score-card"><span>Readiness score</span><strong>{report.scanScore}<small>/100</small></strong><p>A weighted website-signal score. This is not an AI search position or citation count.</p></article>
          <article className="visibility-summary-card"><span>Checks requiring attention</span><strong>{flagged.length}</strong><p>{flagged.length ? 'Open the evidence and recommended fixes below.' : 'All measured homepage checks passed.'}</p></article>
          <article className="visibility-summary-card"><span>Tracked scan history</span><strong>{history.length}</strong><p>Saved in this browser only. No account dashboard or cloud sync is connected yet.</p></article>
        </div>

        <div className="visibility-grid">
          <section className="visibility-panel">
            <div className="visibility-panel-heading"><div><p className="eyebrow">Evidence from this scan</p><h3>Readiness checks</h3></div><span>{findings.length} checks</span></div>
            <div className="visibility-check-list">{findings.map(item => <article className="visibility-check" key={item.label}>
              <div className="visibility-check-title"><h4>{item.label}</h4><Status value={item.status} /></div>
              <p>{item.detail}</p><small>Next step: {item.fix}</small>
            </article>)}</div>
          </section>
          <section className="visibility-panel">
            <div className="visibility-panel-heading"><div><p className="eyebrow">Repeated checks</p><h3>Readiness progress</h3></div><span>Last {history.length}</span></div>
            <HistoryChart items={history} />
            <p className="visibility-footnote">History is stored locally in this browser. A persistent client dashboard needs sign-in and server-side report storage.</p>
          </section>
        </div>

        <section className="visibility-panel visibility-engine-panel">
          <div className="visibility-panel-heading"><div><p className="eyebrow">Coverage indicators</p><h3>AI engines and maps</h3></div><span>Homepage signals only</span></div>
          <p className="visibility-disclosure">These cards report crawler access or profile links detected on the homepage. They do not verify whether an engine cited or ranked the business.</p>
          <div className="visibility-engine-grid">{[...report.aiCards, ...report.mapCards].map(item => <article className="visibility-engine-card" key={item.label}>
            <div><h4>{item.label}</h4><Status value={item.status} /></div><p>{item.detail}</p>
          </article>)}</div>
        </section>

        <div className="visibility-contact">
          <div><p className="eyebrow">Want direct visibility tracking?</p><h3>Ask us to verify engine results and business listings.</h3><p>Direct citation and ranking checks require prompt-by-location monitoring on the selected platforms.</p></div>
          <a href={'mailto:seopune360@gmail.com?subject=' + emailSubject + '&body=' + emailBody}>Request a visibility review</a>
        </div>
      </>}
      <p className="visibility-privacy">Test workspace · This page is excluded from search indexing. Scan history stays in this browser unless you request a report by email.</p>
    </div>
  </section>;
}
