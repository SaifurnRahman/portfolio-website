import React from 'react';
import Hero from '../components/Hero';
import Showreel from '../components/Showreel';
import ProofStrip from '../components/ProofStrip';
import Cases from '../components/Cases';
import Services from '../components/Services';
import Process from '../components/Process';
import Studio from '../components/Studio';
import TestimonialsSection from '../components/TestimonialsSection';
import PricingSection from '../components/PricingSection';
import FaqSection from '../components/FaqSection';
import ContactSection from './ContactSection';

// Work-first home page: promise, reel, proof, then the work itself.
// The full archive lives on /work; the work section links there.
const Home = () => (
  <div id="home">
    <Hero />
    <Showreel />
    <ProofStrip />
    <Cases />
    <Services />
    <Process />
    <Studio variant="teaser" />
    <TestimonialsSection />
    <PricingSection index="05" />
    <FaqSection index="06" />
    <ContactSection index="07" />
  </div>
);

export default Home;
