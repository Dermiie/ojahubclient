import { MotionConfig } from 'framer-motion';
import CtaSection from '../../components/landing/cta-section';
import FaqSection from '../../components/landing/faq-section';
import FeaturesSection from './components/features-section';
import Footer from '../../components/landing/footer';
import Hero from './components/hero';
import LedgerSection from './components/ledger-section';
import MarketsGallery from './components/markets-gallery';
import Navbar from '../../components/landing/navbar';
import PricingSection from './components/pricing-section';
import StepsSection from './components/steps-section';

export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-background-main font-sans text-text-primary">
        <Navbar />
        <main>
          <Hero />
          <MarketsGallery />
          <StepsSection />
          <FeaturesSection />
          <LedgerSection />
          <PricingSection />
          <FaqSection />
          <CtaSection />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
