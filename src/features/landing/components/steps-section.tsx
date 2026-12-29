// [TAXES] "From invoice to verified payment in four steps".
// The four steps take turns (every 5 seconds). A progress line fills under the active step and a green
// highlight slides from step to step (Framer Motion layoutId). Hover pauses it; click picks a step.
// The phone drawing is shown from tablet up to desktop; phones get just the list, like the design.
import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { cn } from 'cn';
import { LINKS, STEPS } from '../content';
import { AdjustStockScreen, FloatingPhone, PhoneFrame } from './phone-mockup';
import Reveal from './reveal';
import { H2 } from './section-title';

const STEP_SECONDS = 5;

export default function StepsSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const progress = useMotionValue(0);
  const timer = useRef<ReturnType<typeof animate> | null>(null);

  // fill the progress line, then move to the next step
  useEffect(() => {
    progress.set(0);
    const run = animate(progress, 1, {
      duration: STEP_SECONDS,
      ease: 'linear',
      onComplete: () => setActive((current) => (current + 1) % STEPS.length),
    });
    timer.current = run;
    return () => run.stop();
  }, [active, progress]);

  // hover pauses the line
  useEffect(() => {
    if (paused) timer.current?.pause();
    else timer.current?.play();
  }, [paused]);

  return (
    <section id="how-it-works" className="scroll-mt-20 px-5 py-14 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-300 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:pl-6">
          <Reveal>
            <h2 className={cn(H2, 'max-w-600')}>From invoice to verified payment in four steps.</h2>
            <p className="mt-5 max-w-420 text-b1-medium text-text-secondary">
              Your customers still pay by bank transfer, the way they already do. OjaHub does the checking.
            </p>
          </Reveal>

          <ol className="mt-8 flex flex-col" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {STEPS.map((step, index) => {
              const isActive = active === index;
              return (
                <li key={step.title}>
                  <button
                    type="button"
                    onClick={() => setActive(index)}
                    aria-current={isActive ? 'step' : undefined}
                    className="relative flex w-full items-start gap-4 rounded-2xl px-4 pb-6 pt-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-primary-base/30 md:max-w-140 md:gap-5"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="step-highlight"
                        className="absolute inset-0 rounded-2xl bg-primary-subtle"
                        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      />
                    )}
                    <span
                      className={cn(
                        'relative flex size-10 shrink-0 items-center justify-center rounded-full border text-[16px] font-medium transition-colors duration-300',
                        isActive ? 'border-primary-hover bg-primary-hover text-text-inverse' : 'border-text-primary/60 bg-background-main text-text-primary',
                      )}
                    >
                      {index + 1}
                    </span>
                    <span className="relative flex flex-col gap-1.5">
                      <span className="text-[17px] font-semibold leading-snug text-text-primary md:font-medium">{step.title}</span>
                      <span className="text-b2-regular leading-relaxed text-text-secondary">{step.text}</span>
                    </span>
                    {isActive && (
                      <span className="absolute inset-x-4 bottom-3 h-0.75 overflow-hidden rounded-full bg-primary-light/60">
                        <motion.span style={{ scaleX: progress }} className="block h-full origin-left rounded-full bg-primary-hover" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <Reveal delay={0.1} className="mt-6 px-0 md:px-4">
            <Link
              to={LINKS.startTrial}
              className={cn(buttonVariants(), 'h-13 w-full bg-primary-base px-8 text-[16px] font-bold text-text-inverse hover:bg-primary-hover md:w-auto')}
            >
              Start free trial
            </Link>
          </Reveal>
        </div>

        {/* phone (hidden on phones) */}
        <Reveal className="hidden justify-center lg:flex">
          <FloatingPhone>
            <PhoneFrame className="w-82.5">
              <AdjustStockScreen />
            </PhoneFrame>
          </FloatingPhone>
        </Reveal>
      </div>
    </section>
  );
}
