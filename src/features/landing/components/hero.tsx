// [TAXES] Hero: big headline (React Bits BlurText), intro, two buttons, and the dashboard preview
// which eases up and scales in as you scroll (Framer Motion useScroll / useTransform).
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import BlurText from '@/components/react-bits/blur-text';
import { cn } from 'cn';
import { LINKS, scrollToSection } from '../content';
import DashboardPreview from './dashboard-preview';

export default function Hero() {
  const previewRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: previewRef, offset: ['start end', 'start 0.35'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [48, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.4], [0.4, 1]);

  return (
    <section className="px-5 pb-16 pt-6 md:px-8 md:pb-24 md:pt-10 flex flex-col gap-11.5 md:gap-15 ">
      <div className="mx-auto flex max-w-300 flex-col gap-6.5 md:gap-7.5 items-center text-center">
        <h1 className="text-[48px] font-bold leading-[0.95] tracking-[-0.065em] md:text-[120px] md:font-extrabold md:tracking-[-10%] ">
          <span className="block text-text-primary">
            <BlurText text="Get paid." delay={140} />
          </span>
          <span className="block text-[#12432A]">
            <BlurText text="No fake alerts." delay={140} startDelay={0.35} />
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.7 }}
          className=" max-w-87.5 md:max-w-165 text-[17px] leading-[155%] md:text-[22px] font-normal md:font-medium text-text-secondary"
        >
          One invoice, one account number. Payment confirmed by the bank, not by screenshots.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.7 }}
          className=" flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center"
        >
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
            <Link
              to={LINKS.startTrial}
              className={cn(buttonVariants(), 'h-13.5 w-full rounded-full bg-primary-base px-8 text-[16px] font-bold tracking-[-2%] text-text-inverse hover:bg-primary-hover sm:w-auto')}
            >
              Start free trial
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
            <button
              type="button"
              onClick={() => scrollToSection('product')}
              className={cn(buttonVariants({ variant: 'outline' }), 'h-13.5 w-full rounded-full border-text-tertiary px-8 text-[16px] font-bold text-text-primary sm:w-auto')}
            >
              See the product
            </button>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        id="product"
        ref={previewRef}
        style={{ scale, y, opacity }}
        className="mx-auto w-full max-w-300 scroll-mt-24"
      >
        <DashboardPreview />
      </motion.div>
    </section>
  );
}
