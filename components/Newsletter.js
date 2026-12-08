'use client';

import { useState } from 'react';
import { useToast } from './ToastProvider';

export default function Newsletter() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  function submit(event) {
    event.preventDefault();
    const value = email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    if (!valid) {
      showToast('Add a valid email address to join the list.');
      return;
    }

    setEmail('');
    showToast('You’re on the list. Welcome to the buzz!');
  }

  return (
    <section className="newsletter" id="newsletter">
      <div className="wrap newsletter-inner">
        <div>
          <p className="eyebrow">DON&apos;T MISS A THING</p>
          <h2>Get the vibe in your inbox.</h2>
          <p>One sharp email a week: the stories, sounds and moments worth your time.</p>
        </div>
        <form className="newsletter-form" id="newsletterForm" noValidate onSubmit={submit}>
          <input
            type="email"
            id="newsletterEmail"
            placeholder="Your email address"
            aria-label="Email address"
            value={email}
            onChange={event => setEmail(event.target.value)}
            required
          />
          <button type="submit">Join the list</button>
        </form>
      </div>
    </section>
  );
}
