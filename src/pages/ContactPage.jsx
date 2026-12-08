import React from 'react';
import data from '../data/portfolio.json';
import ContactSection from './ContactSection';
import StudioForm from '../components/studio/StudioForm';
import PageHero from '../components/ui/PageHero';
import AudienceTabs, { useAudience } from '../components/ui/AudienceTabs';
import useSeo from '../lib/useSeo';

const { contactPage: page } = data;

// /contact — one address for both audiences. The fashion brief (with email and
// WhatsApp cards) or the detailed studio brief, picked by ?type=fashion|studio.
const ContactPage = () => {
  useSeo(page.seo);
  const [type, pick] = useAudience(page.filters);

  return (
    <div id="contact-page">
      <section className="relative pt-16 sm:pt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PageHero label={page.label} title={page.title} accent={page.accent} sub={page.sub}>
            <div className="pt-4">
              <AudienceTabs filters={page.filters} value={type} onChange={pick} label="I'm a" />
            </div>
          </PageHero>
        </div>
      </section>
      {type === 'studio' ? <StudioForm heading={false} /> : <ContactSection heading={false} />}
    </div>
  );
};

export default ContactPage;
