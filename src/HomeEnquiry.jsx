import { useEffect, useRef, useState } from 'react';

const emptyFields = { name: '', phone: '', email: '', city: '' };
const fieldDefinitions = [
  { key: 'name', label: 'Name', placeholder: 'Your full name', autoComplete: 'name', type: 'text' },
  { key: 'phone', label: 'Contact', placeholder: 'Your contact number', autoComplete: 'tel', type: 'tel', inputMode: 'numeric' },
  { key: 'email', label: 'Email', placeholder: 'you@example.com', autoComplete: 'email', type: 'email' },
  { key: 'city', label: 'City', placeholder: 'Your city', autoComplete: 'address-level2', type: 'text' },
];

export function validateEnquiry(fields) {
  const errors = {};
  const letters = /^[\p{L}\p{M}]+(?: +[\p{L}\p{M}]+)*$/u;
  for (const key of ['name', 'city']) {
    const value = fields[key].trim();
    if (!value) errors[key] = (key === 'name' ? 'Name' : 'City') + ' is required.';
    else if (!letters.test(value)) errors[key] = 'Use letters and spaces only.';
  }
  if (!fields.phone.trim()) errors.phone = 'Contact number is required.';
  else if (!/^[0-9]{10,15}$/.test(fields.phone.trim())) errors.phone = 'Enter 10–15 digits only.';
  if (!fields.email.trim()) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) errors.email = 'Enter a valid email address.';
  return errors;
}

export function HomeEnquiry() {
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState(emptyFields);
  const [touched, setTouched] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef(null);
  const trigger = useRef(null);
  const sendingRef = useRef(false);
  const errors = validateEnquiry(fields);

  useEffect(() => {
    let timer;
    try {
      if (!window.sessionStorage.getItem('seopune360-home-enquiry-seen')) {
        timer = window.setTimeout(() => {
          setOpen(true);
          window.sessionStorage.setItem('seopune360-home-enquiry-seen', '1');
        }, 1200);
      }
    } catch {
      timer = window.setTimeout(() => setOpen(true), 1200);
    }
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector('input')?.focus();
    function handleKey(event) {
      if (event.key === 'Escape' && !sendingRef.current) setOpen(false);
      if (event.key !== 'Tab') return;
      const focusable = Array.from(dialog.current?.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href]') || []);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
      trigger.current?.focus({ preventScroll: true });
    };
  }, [open]);

  function reopen() {
    try { window.sessionStorage.setItem('seopune360-home-enquiry-seen', '1'); } catch { /* Optional session preference. */ }
    setError('');
    setOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    setAttempted(true);
    setError('');
    const currentErrors = validateEnquiry(fields);
    const firstInvalid = fieldDefinitions.find(({ key }) => currentErrors[key]);
    if (firstInvalid) {
      dialog.current?.querySelector('[name="' + firstInvalid.key + '"]')?.focus();
      return;
    }
    sendingRef.current = true;
    setSending(true);
    const clean = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
    try {
      const response = await fetch('https://formsubmit.co/ajax/seopune360@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...clean, _subject: 'New SEOPune360 website enquiry' }),
      });
      const result = await response.json();
      if (!response.ok || (result.success !== true && result.success !== 'true')) {
        throw new Error('Enquiry delivery failed.');
      }
      window.location.assign('/thank-you/');
    } catch {
      setError('Your enquiry could not be sent. Please try again or email seopune360@gmail.com.');
      sendingRef.current = false;
      setSending(false);
    }
  }

  return <>
    <button ref={trigger} type="button" className="home-enquiry-trigger" onClick={reopen}>Request a callback <span aria-hidden="true">↗</span></button>
    {open && <div className="home-enquiry-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !sending) setOpen(false);
    }}>
      <section ref={dialog} className="home-enquiry-dialog" role="dialog" aria-modal="true" aria-labelledby="home-enquiry-title" aria-describedby="home-enquiry-description">
        <button type="button" className="home-enquiry-close" aria-label="Close enquiry form" onClick={() => setOpen(false)} disabled={sending}>×</button>
        <p className="home-enquiry-kicker">SEOPUNE360 / LET’S TALK</p>
        <h2 id="home-enquiry-title">Request a <span>callback.</span></h2>
        <p id="home-enquiry-description">Share your details and our team will get in touch about your digital growth goals.</p>
        <form noValidate onSubmit={submit}>
          <div className="home-enquiry-grid">
            {fieldDefinitions.map(({ key, label, ...input }) => {
              const message = (attempted || touched[key]) && errors[key];
              return <div className="home-enquiry-field" key={key}>
                <label htmlFor={'home-enquiry-' + key}>{label} <span aria-hidden="true">*</span></label>
                <input {...input} id={'home-enquiry-' + key} name={key} required value={fields[key]}
                  aria-invalid={Boolean(message)} aria-describedby={message ? 'home-error-' + key : undefined}
                  onChange={(event) => setFields((previous) => ({ ...previous, [key]: event.target.value }))}
                  onBlur={() => setTouched((previous) => ({ ...previous, [key]: true }))} />
                {message && <small id={'home-error-' + key} className="home-enquiry-error">{message}</small>}
              </div>;
            })}
          </div>
          <button type="submit" className="home-enquiry-submit" disabled={sending}>{sending ? 'Sending…' : 'Request callback'} <span aria-hidden="true">↗</span></button>
          {error && <p className="home-enquiry-error" role="alert">{error}</p>}
          <p className="home-enquiry-note">All four fields are required. FormSubmit delivers your details to SEOPune360 for follow-up.</p>
        </form>
      </section>
    </div>}
  </>;
}

