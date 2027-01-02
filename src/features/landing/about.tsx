import Navbar from '@/components/landing/navbar';
import AboutSection from './components/about/about-section';
import CareSection from './components/about/care-section';
import Team from './components/about/team';
import Faq from './components/about/faq-section';
import CTA from './components/about/cta-section';
import Footer from '@/components/landing/footer';
import Hero from './components/about/hero';

export default function About() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background-main font-sans text-text-primary">
      <Navbar />
      <main>
        <Hero />

        <AboutSection />
        <CareSection />
        <Team />
        <Faq />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
