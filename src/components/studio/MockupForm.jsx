import React, { useEffect, useState } from 'react';
import { takePrefill, onPrefill } from '../../lib/prefill';
import { HiArrowUpRight } from 'react-icons/hi2';
import data from '../../data/portfolio.json';
import { insertRow } from '../../lib/supabase';
import { sendEmail } from '../../lib/notify';

const { contact } = data;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const blank = { name: '', email: '', link: '', need: '', message: '', website: '' };

const Field = ({ id, label, error, children }) => (
  <div className="space-y-2">
    <label htmlFor={id} className="block text-sm font-semibold text-fg">{label}</label>
    {children}
    {error && <p id={`${id}-err`} className="text-sm text-red-500">{error}</p>}
  </div>
);

const inputCls =
  'w-full h-12 bg-transparent border-b border-line text-fg placeholder:text-faint focus:outline-none focus:border-accent transition-colors';

// Free mockup / free reel request. Saved to Supabase (source "studio") and
// emailed at the same time; either one landing counts as sent.
const MockupForm = ({ needs, success }) => {
  const [v, setV] = useState(blank);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);

  // A package button on the page can hand over a line for the message.
  useEffect(() => {
    const apply = (p) => p && p.from === 'studio-package' && setV((s) => ({ ...s, message: p.message }));
    apply(takePrefill());
    return onPrefill((p) => {
      takePrefill();
      apply(p);
    });
  }, []);
  const set = (k) => (e) => {
    setV({ ...v, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (v.website) return; // honeypot
    const errs = {};
    if (!v.name.trim()) errs.name = 'Add your name.';
    if (!EMAIL.test(v.email.trim())) errs.email = 'Add a valid email.';
    if (!v.link.trim()) errs.link = 'Add your website or a social link.';
    if (!v.need) errs.need = 'Pick what you need.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`fm-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setSending(true);
    setFailed(false);
    const row = {
      source: 'studio',
      name: v.name.trim(),
      email: v.email.trim(),
      brand_link: v.link.trim(),
      needs: [v.need],
      message: v.message.trim() || '(no message)',
      subject: `[Studio] Free mockup request — ${v.name.trim()}`,
    };
    const [saved, mailed] = await Promise.allSettled([
      insertRow('messages', row),
      sendEmail(
        contact.email,
        row.subject,
        { Source: 'studio · free mockup', Name: row.name, Email: row.email, 'Website or social': row.brand_link, Needs: v.need, Message: v.message.trim() || '-' },
        row.email
      ),
    ]);
    setSending(false);
    if (saved.status === 'fulfilled' || mailed.status === 'fulfilled') setDone(true);
    else setFailed(true);
  };

  if (done) {
    return (
      <div role="status" className="rounded-[1.5rem] border border-accent/50 bg-card/60 p-8 sm:p-10">
        <p className="font-display text-4xl sm:text-5xl text-fg leading-tight">{success}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-[1.5rem] border border-line bg-card/60 p-6 sm:p-10 space-y-7">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
        <Field id="fm-name" label="Name *" error={errors.name}>
          <input id="fm-name" autoComplete="name" value={v.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'fm-name-err' : undefined} className={inputCls} placeholder="Jordan Reed" />
        </Field>
        <Field id="fm-email" label="Email *" error={errors.email}>
          <input id="fm-email" type="email" autoComplete="email" value={v.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'fm-email-err' : undefined} className={inputCls} placeholder="you@yourname.com" />
        </Field>
      </div>
      <Field id="fm-link" label="Website or social link *" error={errors.link}>
        <input id="fm-link" value={v.link} onChange={set('link')} aria-invalid={!!errors.link} aria-describedby={errors.link ? 'fm-link-err' : undefined} className={inputCls} placeholder="yourname.com or @yourhandle" />
      </Field>
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-fg">What do you need? *</legend>
        <div id="fm-need" tabIndex={-1} role="radiogroup" aria-invalid={!!errors.need} className="flex flex-wrap gap-2 outline-none">
          {needs.map((n) => {
            const on = v.need === n;
            return (
              <button
                type="button"
                role="radio"
                aria-checked={on}
                key={n}
                onClick={() => { setV({ ...v, need: n }); setErrors({ ...errors, need: undefined }); }}
                className={`h-11 sm:h-10 px-4 rounded-full border text-sm font-semibold transition-colors ${on ? 'bg-accent border-accent text-white' : 'border-line text-fg hover:border-accent/60'}`}
              >
                {n}
              </button>
            );
          })}
        </div>
        {errors.need && <p className="text-sm text-red-500">{errors.need}</p>}
      </fieldset>
      <Field id="fm-message" label="Message (optional)">
        <textarea id="fm-message" rows={3} value={v.message} onChange={set('message')} className={`${inputCls} h-auto py-3 resize-y`} placeholder="Tell us a little about what you do." />
      </Field>
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} className="hidden" aria-hidden="true" />
      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button type="submit" disabled={sending} className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-accent text-white font-bold shadow-lg shadow-accent/25 hover:brightness-110 transition disabled:opacity-70">
          {sending ? 'Sending…' : 'Send my request'}
          <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
        {failed && (
          <p className="text-sm text-red-500">
            That didn't send. Email us at <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a>.
          </p>
        )}
      </div>
    </form>
  );
};

export default MockupForm;
