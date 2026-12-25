import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FaEnvelope, FaWhatsapp, FaCopy, FaCheck, FaPaperPlane, FaInstagram } from 'react-icons/fa';
import { HiArrowUpRight } from 'react-icons/hi2';
import data from '../data/portfolio.json';
import SectionHeading from '../components/ui/SectionHeading';
import LocalTime from '../components/ui/LocalTime';
import { insertRow } from '../lib/supabase';
import { sendLeadEmail } from '../lib/notify';
import { takePrefill, onPrefill } from '../lib/prefill';
import { track } from '../lib/track';

const ease = [0.22, 1, 0.36, 1];
const projectTypes = ['Brand identity', 'Website / Shopify', 'Launch content', 'Full launch', 'Something else'];
const budgets = ['Under $1k', '$1k–2.5k', '$2.5k–5k', '$5k+', 'Not sure yet'];
const inputClass =
  'peer w-full bg-transparent border-0 border-b border-line focus:border-accent px-0 pt-6 pb-2 text-fg placeholder-transparent outline-none transition-colors';
const labelClass =
  'absolute left-0 top-0 text-xs text-faint transition-all peer-placeholder-shown:top-6 peer-placeholder-shown:text-sm peer-focus:top-0 peer-focus:text-xs peer-focus:text-accent';

const ContactCard = ({ icon, title, note, value, href, onCopy, copied, action, copyLabel = 'Copy' }) => (
  <div className="group rounded-2xl border border-line bg-card/70 p-5 sm:p-6 hover:border-accent/50 transition-colors">
    <div className="flex items-start gap-4">
      <span className="w-11 h-11 shrink-0 rounded-full bg-accent/10 text-accent flex items-center justify-center">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="label">{title}</p>
        <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="block mt-1 py-2.5 sm:py-0 -my-1.5 sm:my-0 text-fg font-semibold hover:text-accent truncate">{value}</a>
        <p className="text-xs text-muted mt-1">{note}</p>
      </div>
    </div>
    <div className="mt-4 flex gap-2">
      <button
        onClick={onCopy}
        className="inline-flex items-center gap-1.5 h-11 sm:h-8 px-4 sm:px-3 rounded-full border border-line text-xs text-muted hover:text-fg hover:border-faint transition-colors"
      >
        {copied ? <FaCheck size={10} className="text-emerald-500" /> : <FaCopy size={10} />}
        {copied ? 'Copied' : copyLabel}
      </button>
      {action}
    </div>
  </div>
);

const ContactSection = ({ index, heading = true }) => {
  const [copied, setCopied] = useState('');
  const [formStatus, setFormStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [projectType, setProjectType] = useState(projectTypes[0]);
  const messageRef = useRef(null);
  const fromHero = useRef(false);

  // Another part of the site (the hoodie hero) can hand over a pre-written
  // message. It only fills the form; nothing is sent until the visitor presses Send.
  useEffect(() => {
    const apply = (p) => {
      if (!p || !messageRef.current) return;
      if (p.message) messageRef.current.value = p.message;
      if (p.projectType && projectTypes.includes(p.projectType)) setProjectType(p.projectType);
      fromHero.current = p.from === 'hero';
    };
    apply(takePrefill());
    return onPrefill((p) => {
      takePrefill();
      apply(p);
    });
  }, []);

  const { email, phone, whatsappNumber, intro, instagram } = data.contact;
  const { studio } = data;
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;

  const copy = (key, value) => {
    navigator.clipboard.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(''), 2500);
  };

  const openWhatsApp = (form) => {
    const text = [
      `Hi ${studio.name}! 👋`,
      '',
      `*Name:* ${form.get('name')}`,
      `*Email:* ${form.get('email')}`,
      `*Project:* ${projectType}`,
      `*Budget:* ${form.get('budget')}`,
      `*Brand:* ${form.get('brand_link') || '-'}`,
      '',
      form.get('message'),
    ].join('\n');
    window.open(`${whatsappUrl}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  // Each message is saved to Supabase AND emailed to the studio inbox (FormSubmit),
  // in parallel. If both fail, WhatsApp opens with the message already written.
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formEl = e.target;
    const form = new FormData(formEl);
    const lead = {
      name: form.get('name'),
      email: form.get('email'),
      subject: form.get('subject') || projectType,
      message: form.get('message'),
      project_type: projectType,
      budget: form.get('budget'),
      brand_link: form.get('brand_link') || null,
    };
    setSending(true);
    const [saved, mailed] = await Promise.allSettled([
      insertRow('messages', lead),
      sendLeadEmail(email, lead),
    ]);
    if (saved.status === 'fulfilled' || mailed.status === 'fulfilled') {
      setFormStatus('Thanks! Your message is in. We reply within 24 hours.');
      track('Contact form sent', { source: 'fashion', from: fromHero.current ? 'hero' : 'form' });
      fromHero.current = false;
      formEl.reset();
    } else {
      openWhatsApp(form);
      setFormStatus('WhatsApp opened. Press send there to deliver your message.');
    }
    setSending(false);
    setTimeout(() => setFormStatus(''), 8000);
  };

  return (
    <section id="contact" className="relative py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {heading && <SectionHeading index={index} label="Contact" title="Let's launch" accent="your brand." intro={intro} />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

          {/* Direct contact */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="lg:col-span-5 space-y-4"
          >
            <ContactCard
              icon={<FaEnvelope size={16} />}
              title="Email"
              note="We reply within 24 hours"
              value={email}
              href={`mailto:${email}`}
              onCopy={() => copy('email', email)}
              copied={copied === 'email'}
            />
            <ContactCard
              icon={<FaWhatsapp size={18} />}
              title="WhatsApp / Phone"
              note="Available for quick chats"
              value={phone}
              href={`tel:+${whatsappNumber}`}
              onCopy={() => copy('phone', phone)}
              copied={copied === 'phone'}
              action={
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-11 sm:h-8 px-4 sm:px-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-xs text-white font-semibold transition-colors"
                >
                  Chat <HiArrowUpRight size={12} />
                </a>
              }
            />
            <ContactCard
              icon={<FaInstagram size={17} />}
              title="Instagram"
              note={<>DM the word <strong className="text-accent">{instagram.keyword}</strong> to start a project</>}
              value={instagram.handle}
              href={instagram.url}
              onCopy={() => copy('instagram', instagram.keyword)}
              copied={copied === 'instagram'}
              copyLabel={`Copy "${instagram.keyword}"`}
              action={
                <a
                  href={instagram.dm}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-11 sm:h-8 px-4 sm:px-3 rounded-full bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] text-xs text-white font-semibold hover:brightness-110 transition"
                >
                  DM {instagram.keyword} <HiArrowUpRight size={12} />
                </a>
              }
            />
            <div className="rounded-2xl border border-dashed border-line p-5 sm:p-6 flex items-center justify-between gap-4">
              <div>
                <p className="label">Based in</p>
                <p className="mt-1 text-fg font-semibold">{studio.location}</p>
              </div>
              <div className="text-right">
                <p className="label">Local time</p>
                <LocalTime timeZone={studio.timezone} className="mt-1 block font-mono text-sm text-accent" />
              </div>
            </div>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease }}
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-[2rem] border border-line bg-card/80 p-6 sm:p-10 space-y-8"
          >
            <p className="font-display text-3xl text-fg">Start a <em className="text-accent">project</em></p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="relative">
                <input id="name" name="name" type="text" required placeholder="Your name" className={inputClass} />
                <label htmlFor="name" className={labelClass}>Your name</label>
              </div>
              <div className="relative">
                <input id="email" name="email" type="email" required placeholder="Email address" className={inputClass} />
                <label htmlFor="email" className={labelClass}>Email address</label>
              </div>
            </div>
            <fieldset className="space-y-3">
              <legend className="text-xs text-faint mb-3">What do you need?</legend>
              <div className="flex flex-wrap gap-2">
                {projectTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setProjectType(t)}
                    aria-pressed={projectType === t}
                    className={`h-11 sm:h-9 px-4 rounded-full text-sm border transition-colors ${
                      projectType === t ? 'bg-accent border-accent text-white' : 'border-line text-muted hover:text-fg hover:border-faint'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="relative">
                <input id="brand_link" name="brand_link" type="text" placeholder="Instagram or website" className={inputClass} />
                <label htmlFor="brand_link" className={labelClass}>Instagram or website (optional)</label>
              </div>
              <div className="relative">
                <select id="budget" name="budget" defaultValue="Not sure yet" className={`${inputClass} pt-6 bg-transparent [&>option]:bg-card`}>
                  {budgets.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <label htmlFor="budget" className="absolute left-0 top-0 text-xs text-faint">Budget</label>
              </div>
            </div>
            <div className="relative">
              <textarea ref={messageRef} id="message" name="message" rows={4} required placeholder="Message" className={`${inputClass} resize-none`} />
              <label htmlFor="message" className={labelClass}>Tell us about your brand and launch date…</label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm text-accent max-w-xs" aria-live="polite">
                {formStatus || <span className="text-faint text-xs">We reply within 24 hours.</span>}
              </span>
              <button
                type="submit"
                disabled={sending}
                className="disabled:opacity-60 group inline-flex items-center gap-2 h-12 px-7 rounded-full bg-accent text-white text-sm font-semibold shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-shadow"
              >
                <FaPaperPlane size={14} />
                {sending ? 'Sending…' : 'Send message'}
                <HiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
