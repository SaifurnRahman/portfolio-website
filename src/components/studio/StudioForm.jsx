import React, { useState } from 'react';
import { HiArrowUpRight, HiCheck } from 'react-icons/hi2';
import data from '../../data/portfolio.json';
import SectionHeading from '../ui/SectionHeading';
import { insertRow } from '../../lib/supabase';
import { sendEmail } from '../../lib/notify';

const { contact } = data;
const opts = data.studioPage.form;

const inputBase =
  'w-full bg-transparent border-b py-3 text-fg placeholder:text-faint focus:outline-none transition-colors';
const fieldLabel = 'block text-sm text-fg font-medium mb-1';

const EMPTY = {
  name: '', email: '', phone: '', company: '', link: '', industry: '', needs: [],
  projectType: '', budget: '', timeline: '', details: '', references: '', heardFrom: '', website: '',
};

const validate = (v) => {
  const e = {};
  if (!v.name.trim()) e.name = 'Please add your name.';
  if (!v.email.trim()) e.email = 'Please add your email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'That email doesn’t look right.';
  if (!v.company.trim()) e.company = 'Please add your company or business name.';
  if (!v.industry) e.industry = 'Please choose an industry.';
  if (!v.needs.length) e.needs = 'Pick at least one.';
  if (!v.projectType) e.projectType = 'Please choose a project type.';
  if (!v.budget) e.budget = 'Please choose a budget range.';
  if (!v.timeline) e.timeline = 'Please choose a timeline.';
  if (v.details.trim().length < 30) e.details = 'Please write at least 30 characters so we understand the project.';
  return e;
};

const FieldError = ({ msg }) => (msg ? <p className="mt-1.5 text-xs text-red-500">{msg}</p> : null);

const Chip = ({ active, onClick, children, role = 'checkbox' }) => (
  <button
    type="button"
    role={role}
    aria-checked={active}
    onClick={onClick}
    className={`h-11 sm:h-9 px-4 rounded-full text-sm border transition-colors ${
      active ? 'bg-accent border-accent text-white' : 'border-line text-muted hover:text-fg hover:border-faint'
    }`}
  >
    {children}
  </button>
);

// Project form for /studio. Saves to Supabase (source = "studio") and emails the inbox,
// in parallel; either one succeeding counts as delivered.
const StudioForm = ({ heading = true }) => {
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [doneName, setDoneName] = useState('');
  const [failed, setFailed] = useState(false);

  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e?.target ? e.target.value : e }));
  const toggleNeed = (n) => setV((s) => ({ ...s, needs: s.needs.includes(n) ? s.needs.filter((x) => x !== n) : [...s.needs, n] }));
  const line = (k) => `${inputBase} ${errors[k] ? 'border-red-500' : 'border-line focus:border-accent'}`;

  const submit = async (e) => {
    e.preventDefault();
    if (v.website) return; // honeypot: bots fill hidden fields
    const errs = validate(v);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`sf-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setSending(true);
    setFailed(false);
    const row = {
      source: 'studio',
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim() || null,
      company: v.company.trim(),
      brand_link: v.link.trim() || null,
      industry: v.industry,
      needs: v.needs,
      project_type: v.projectType,
      budget: v.budget,
      timeline: v.timeline,
      message: v.details.trim(),
      reference_links: v.references.trim() || null,
      heard_from: v.heardFrom || null,
      subject: `[Studio] New project — ${v.company.trim()}`,
    };
    const [saved, mailed] = await Promise.allSettled([
      insertRow('messages', row),
      sendEmail(
        contact.email,
        row.subject,
        {
          Source: 'studio',
          Name: row.name,
          Email: row.email,
          'WhatsApp / phone': row.phone || '-',
          Company: row.company,
          'Website or Instagram': row.brand_link || '-',
          Industry: row.industry,
          Needs: row.needs.join(', '),
          'Project type': row.project_type,
          Budget: row.budget,
          Timeline: row.timeline,
          Project: row.message,
          References: row.reference_links || '-',
          'Heard about us': row.heard_from || '-',
        },
        row.email,
      ),
    ]);
    setSending(false);
    if (saved.status === 'fulfilled' || mailed.status === 'fulfilled') setDoneName(row.name.split(' ')[0]);
    else setFailed(true);
  };

  return (
    <section id="studio-form" className="relative py-16 sm:py-28 scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {heading && (
          <SectionHeading
            index="06"
            label="Start a project"
            title="Tell us about your"
            accent="project."
            intro="Fill this in and we’ll reply within 24 hours with next steps."
          />
        )}

        {doneName ? (
          <div className="rounded-[1.75rem] border border-accent/50 bg-accent/[0.06] p-8 sm:p-12 text-center space-y-3" role="status">
            <span className="mx-auto w-12 h-12 rounded-full bg-accent text-white flex items-center justify-center">
              <HiCheck size={22} />
            </span>
            <p className="font-display text-4xl text-fg">Thanks, {doneName}.</p>
            <p className="text-muted">We’ll reply within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="rounded-[1.75rem] border border-line bg-card/70 p-6 sm:p-10 space-y-8">
            <input type="hidden" name="source" value="studio" />
            {/* Honeypot: hidden from people, filled by bots */}
            <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
              <label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} /></label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <label htmlFor="sf-name" className={fieldLabel}>Your name *</label>
                <input id="sf-name" className={line('name')} value={v.name} onChange={set('name')} autoComplete="name" />
                <FieldError msg={errors.name} />
              </div>
              <div>
                <label htmlFor="sf-email" className={fieldLabel}>Email *</label>
                <input id="sf-email" type="email" className={line('email')} value={v.email} onChange={set('email')} autoComplete="email" />
                <FieldError msg={errors.email} />
              </div>
              <div>
                <label htmlFor="sf-phone" className={fieldLabel}>WhatsApp / phone</label>
                <input id="sf-phone" type="tel" placeholder="+1 555 000 0000" className={line('phone')} value={v.phone} onChange={set('phone')} autoComplete="tel" />
              </div>
              <div>
                <label htmlFor="sf-company" className={fieldLabel}>Company / business name *</label>
                <input id="sf-company" className={line('company')} value={v.company} onChange={set('company')} autoComplete="organization" />
                <FieldError msg={errors.company} />
              </div>
              <div>
                <label htmlFor="sf-link" className={fieldLabel}>Website or Instagram</label>
                <input id="sf-link" className={line('link')} value={v.link} onChange={set('link')} placeholder="yourbusiness.com or @handle" />
              </div>
              <div>
                <label htmlFor="sf-industry" className={fieldLabel}>Industry *</label>
                <select id="sf-industry" className={`${line('industry')} [&>option]:bg-card`} value={v.industry} onChange={set('industry')}>
                  <option value="">Choose one</option>
                  {opts.industries.map((o) => <option key={o}>{o}</option>)}
                </select>
                <FieldError msg={errors.industry} />
              </div>
            </div>

            <fieldset>
              <legend className={fieldLabel}>What do you need? *</legend>
              <div id="sf-needs" tabIndex={-1} className="mt-2 flex flex-wrap gap-2">
                {opts.needs.map((n) => <Chip key={n} active={v.needs.includes(n)} onClick={() => toggleNeed(n)}>{n}</Chip>)}
              </div>
              <FieldError msg={errors.needs} />
            </fieldset>

            <fieldset>
              <legend className={fieldLabel}>Project type *</legend>
              <div id="sf-projectType" tabIndex={-1} role="radiogroup" className="mt-2 flex flex-wrap gap-2">
                {opts.projectTypes.map((n) => <Chip key={n} role="radio" active={v.projectType === n} onClick={() => set('projectType')(n)}>{n}</Chip>)}
              </div>
              <FieldError msg={errors.projectType} />
            </fieldset>

            <fieldset>
              <legend className={fieldLabel}>Budget *</legend>
              <div id="sf-budget" tabIndex={-1} role="radiogroup" className="mt-2 flex flex-wrap gap-2">
                {opts.budgets.map((n) => <Chip key={n} role="radio" active={v.budget === n} onClick={() => set('budget')(n)}>{n}</Chip>)}
              </div>
              <FieldError msg={errors.budget} />
            </fieldset>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <label htmlFor="sf-timeline" className={fieldLabel}>Timeline *</label>
                <select id="sf-timeline" className={`${line('timeline')} [&>option]:bg-card`} value={v.timeline} onChange={set('timeline')}>
                  <option value="">Choose one</option>
                  {opts.timelines.map((o) => <option key={o}>{o}</option>)}
                </select>
                <FieldError msg={errors.timeline} />
              </div>
              <div>
                <label htmlFor="sf-heardFrom" className={fieldLabel}>How did you hear about us?</label>
                <select id="sf-heardFrom" className={`${line('heardFrom')} [&>option]:bg-card`} value={v.heardFrom} onChange={set('heardFrom')}>
                  <option value="">Choose one</option>
                  {opts.sources.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="sf-details" className={fieldLabel}>Tell us about the project *</label>
              <textarea
                id="sf-details"
                rows={5}
                className={`${line('details')} resize-none`}
                value={v.details}
                onChange={set('details')}
                placeholder="What does your business do, what do you need, and what would success look like?"
              />
              <div className="flex justify-between">
                <FieldError msg={errors.details} />
                <span className="mt-1.5 ml-auto text-xs text-faint">{v.details.trim().length}/30 min</span>
              </div>
            </div>

            <div>
              <label htmlFor="sf-references" className={fieldLabel}>Reference links</label>
              <textarea id="sf-references" rows={2} className={`${line('references')} resize-none`} value={v.references} onChange={set('references')} placeholder="Sites or designs you like" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="text-xs text-muted">
                We reply within 24 hours · <a href={`mailto:${contact.email}`} className="text-fg hover:text-accent">{contact.email}</a>
              </p>
              <button
                type="submit"
                disabled={sending}
                className="group inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-accent text-white font-semibold shadow-lg shadow-accent/25 disabled:opacity-60"
              >
                {sending ? 'Sending…' : 'Send project details'}
                <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>
            {failed && (
              <p className="text-sm text-red-500" role="alert">
                Something went wrong sending the form. Please email us at {contact.email} or message us on WhatsApp.
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
};

export default StudioForm;
