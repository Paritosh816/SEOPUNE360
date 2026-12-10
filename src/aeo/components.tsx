import type { CSSProperties, FormEvent, ReactNode } from 'react';

export type Finding = { label: string; status: 'Pass' | 'Warning' | 'Missing'; detail: string; fix: string };
export type Report = {
  websiteUrl: string;
  scanScore: number;
  missingItems: string[];
  checks: Finding[];
  aiCards: Finding[];
  mapCards: Finding[];
};
export type Lead = { email: string; newsletterOptIn: boolean };

function StatusBadge({ status }: { status: Finding['status'] }) {
  return <span className={'quick-status quick-status-' + status.toLowerCase()}>{status}</span>;
}

export function TeaserScorecard({ report }: { report: Report }) {
  const flags = report.checks.filter(item => item.status !== 'Pass').sort((first, second) =>
    Number(second.status === 'Missing') - Number(first.status === 'Missing')).slice(0, 3);
  return (
    <section className="quick-teaser" aria-labelledby="quick-readiness">
      <div className="quick-score">
        <div className="quick-ring" role="img" aria-label={`${report.scanScore} out of 100`}
          style={{ '--quick-score': report.scanScore + '%' } as CSSProperties}>
          <span aria-hidden="true">{report.scanScore}<small>/100</small></span>
        </div>
        <div><h2 id="quick-readiness">AEO &amp; GEO Readiness Score</h2>
          <p>{new URL(report.websiteUrl).hostname}</p>
          <p>Based on signals from your public homepage.</p></div>
      </div>
      <div className="quick-findings">
        <h3>{flags.length ? 'Top findings' : 'Homepage checks passed'}</h3>
        {flags.length ? flags.map(item => <article key={item.label}>
          <div><h4>{item.label}</h4><StatusBadge status={item.status} /></div>
          <p>{item.detail}</p>
        </article>) : <p>All measured homepage signals passed this quick scan.</p>}
      </div>
    </section>
  );
}

export function LeadGateModal({ submitting, error, onSubmit }: {
  submitting: boolean; error: string; onSubmit: (lead: Lead) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit({
      email: String(data.get('email')).trim(),
      newsletterOptIn: data.has('newsletter'),
    });
  }
  return (
    <div className="quick-gate" aria-labelledby="quick-gate-title">
      <form className="quick-gate-card" onSubmit={submit}>
        <h3 id="quick-gate-title">Unlock Your Full AEO &amp; GEO Report</h3>
        <p>Get the full engine breakdown and fix checklist by email. Your email also unlocks the audit roadmap and PDF when the full audit is ready.</p>
        <label htmlFor="quick-email">Work Email</label>
        <input id="quick-email" type="email" name="email" autoComplete="email" maxLength={254} required />
        <label className="quick-consent"><input name="newsletter" type="checkbox" defaultChecked />
          <span>Send me monthly AI search &amp; SEO updates from SEOPUNE360</span>
        </label>
        {error && <p className="quick-error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>{submitting ? 'Unlocking…' : 'Unlock Full Report'}</button>
      </form>
    </div>
  );
}

function ActionBanner({ report }: { report: Report }) {
  const message = `Hi SEOPUNE360, I just scanned ${report.websiteUrl} (Score: ${report.scanScore}/100). I want to get my business submitted to all AI engines & Maps and activate my client dashboard.`;
  const subject = 'Help with my AEO & GEO audit';
  return (
    <aside className="quick-banner">
      <h3>Want us to submit &amp; verify your business across all 7 AI Engines + Maps?</h3>
      <a href={'mailto:seopune360@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message)}>
        Email SEOPune360
      </a>
    </aside>
  );
}

function EngineCards({ title, items }: { title: string; items: Finding[] }) {
  return (
    <div className="quick-engine-group"><h3>{title}</h3><ul className="quick-engine-grid">
      {items.map(item => <li key={item.label}><h4>{item.label}</h4><StatusBadge status={item.status} /><p>{item.detail}</p></li>)}
    </ul></div>
  );
}

export function UnlockedEngineGrid({ report, unlocked, delivery, gate }: {
  report: Report; unlocked: boolean; delivery: string; gate: ReactNode;
}) {
  const fixes = report.checks.filter(item => item.status !== 'Pass');
  return (
    <section className="quick-breakdown" aria-labelledby="quick-breakdown-title">
      <h2 id="quick-breakdown-title">Engine-by-Engine Visual Breakdown</h2>
      {unlocked && <><p role="status" className="quick-delivery">{delivery}</p><ActionBanner report={report} /></>}
      <div className="quick-breakdown-body">
        <div inert={!unlocked} aria-hidden={!unlocked || undefined} className="quick-engine-content">
          <p>Statuses reflect observed website signals. Platform inclusion, rankings and listing ownership require direct checks.</p>
          <EngineCards title="AI engines" items={report.aiCards} />
          <EngineCards title="Maps and business listings" items={report.mapCards} />
          <div className="quick-checklist"><h3>Fix checklist</h3>
            {fixes.length ? <ul>{fixes.map(item => <li key={item.label}>{item.fix}</li>)}</ul> : <p>No fixes were flagged by the quick scan.</p>}
          </div>
        </div>
        {!unlocked && gate}
      </div>
      {unlocked && <ActionBanner report={report} />}
    </section>
  );
}
