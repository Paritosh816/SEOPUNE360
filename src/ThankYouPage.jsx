import { useEffect } from 'react';

export function ThankYouPage() {
  useEffect(() => {
    const timer = window.setTimeout(() => window.location.replace('/'), 1000);
    return () => window.clearTimeout(timer);
  }, []);
  return <main className="home-thank-you">
    <section className="home-thank-you-card" aria-labelledby="thank-you-title">
      <span className="home-thank-you-check" aria-hidden="true">✓</span>
      <p className="home-enquiry-kicker">SEOPUNE360 / ENQUIRY RECEIVED</p>
      <h1 id="thank-you-title">Thank <span>you.</span></h1>
      <p>Your enquiry has been sent. Our team will be in touch.</p>
      <a href="/">Return to the homepage</a>
    </section>
  </main>;
}
