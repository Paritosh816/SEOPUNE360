import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TeaserScorecard, LeadGateModal, UnlockedEngineGrid } from './components';
import type { Lead, Report } from './components';
import './scanner.css';

type SavedScan = { report: Report; reportToken: string | null; unlocked: boolean; delivery: string };
type ScanStart = { id: number; websiteUrl: string };
const storagePrefix = 'seo360.quick-aeo.v1:';
const defaultBackend = 'https://seopune360-audit-module.vercel.app';
const apiBase = (import.meta.env.VITE_AEO_API_BASE ?? defaultBackend).replace(/\/$/, '');

const delay = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms));
const domainKey = (url: string) => new URL(url).hostname.toLowerCase().replace(/^www\./, '');

function readScan(domain: string): SavedScan | null {
  try { return JSON.parse(sessionStorage.getItem(storagePrefix + domain) || 'null'); }
  catch { return null; }
}

function saveScan(scan: SavedScan) {
  try { sessionStorage.setItem(storagePrefix + domainKey(scan.report.websiteUrl), JSON.stringify(scan)); }
  catch { /* Still available in the current view. */ }
}

async function post<T>(path: string, payload: unknown, timeout: number): Promise<T> {
  const response = await fetch(apiBase + '/api/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeout),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'The request could not finish. Please try again.');
  return data as T;
}

function notify(id: number, status: 'ready' | 'error' | 'unlocked', scan?: SavedScan, lead?: Lead) {
  window.dispatchEvent(new CustomEvent('seo360:aeo-state', { detail: { id, status, scan, lead } }));
}

function CombinedAeoResults() {
  const activeId = useRef(0);
  const submitting = useRef(false);
  const [scan, setScan] = useState<SavedScan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function run(event: Event) {
      const { id, websiteUrl } = (event as CustomEvent<ScanStart>).detail;
      activeId.current = id;
      submitting.current = false;
      setScan(null);
      setBusy(false);
      setError('');
      const [data] = await Promise.all([
        post<{ report: Report; reportToken: string | null }>('aeo-quick-scan', { websiteUrl }, 6500).catch(() => null),
        delay(3000),
      ]);
      if (activeId.current !== id) return;
      if (!data) { notify(id, 'error'); return; }
      const previous = readScan(domainKey(data.report.websiteUrl));
      const next = { ...data, unlocked: previous?.unlocked === true, delivery: '' };
      setScan(next);
      notify(id, 'ready', next);
    }
    window.addEventListener('seo360:scan-start', run);
    // The URL may auto-start the audit before React has mounted.
    const queued = document.getElementById('aeo-quick-scan')?.dataset;
    if (queued?.scanId && queued.websiteUrl) {
      void run(new CustomEvent('seo360:scan-start', { detail: { id: Number(queued.scanId), websiteUrl: queued.websiteUrl } }));
    }
    return () => window.removeEventListener('seo360:scan-start', run);
  }, []);

  async function unlock(lead: Lead) {
    if (!scan || scan.unlocked || submitting.current) return;
    const id = activeId.current;
    submitting.current = true;
    setBusy(true);
    setError('');
    const { report, reportToken } = scan;
    try {
      const result = await post<{ success: boolean; emailDelivered: boolean }>('capture-aeo-lead', {
        ...lead, websiteUrl: report.websiteUrl, scanScore: report.scanScore, missingItems: report.missingItems,
        timestamp: new Date().toISOString(), report, reportToken,
      }, 32000);
      if (!result.success) throw new Error('Your report could not be unlocked. Please try again.');
      const delivery = result.emailDelivered ? 'Report unlocked and sent to your work email.' : 'Report unlocked. Your email copy could not be sent.';
      const next = { ...scan, unlocked: true, delivery };
      saveScan(next);
      if (activeId.current === id) {
        setScan(next);
        notify(id, 'unlocked', next, lead);
      }
    } catch (error) {
      if (activeId.current === id) setError(error instanceof Error ? error.message : 'We could not unlock the report.');
    } finally {
      if (activeId.current === id) {
        submitting.current = false;
        setBusy(false);
      }
    }
  }

  return scan && <div className="quick-aeo quick-results" key={scan.report.websiteUrl}>
    <TeaserScorecard report={scan.report} />
    <UnlockedEngineGrid report={scan.report} unlocked={scan.unlocked} delivery={scan.delivery}
      gate={<LeadGateModal submitting={busy} error={error} onSubmit={unlock} />} />
  </div>;
}

const mount = document.getElementById('aeo-quick-scan');
if (mount) createRoot(mount).render(<CombinedAeoResults />);
