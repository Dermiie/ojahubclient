// [TAXES] React Bits "CountUp": a number that springs from `from` up to `to` when it scrolls into view.
import { useInView, useMotionValue, useSpring } from 'framer-motion';
import { useCallback, useEffect, useRef } from 'react';

type CountUpProps = {
  to: number;
  from?: number;
  /** seconds the count takes (roughly) */
  duration?: number;
  /** seconds to wait after it scrolls into view */
  delay?: number;
  /** text before / after the number, e.g. "₦" */
  prefix?: string;
  suffix?: string;
  className?: string;
};

export default function CountUp({
  to,
  from = 0,
  duration = 2,
  delay = 0,
  prefix = '',
  suffix = '',
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(from);
  const spring = useSpring(motionValue, {
    damping: 20 + 40 * (1 / duration),
    stiffness: 100 * (1 / duration),
  });
  const inView = useInView(ref, { once: true, margin: '0px' });

  const format = useCallback(
    (value: number) => `${prefix}${Math.round(value).toLocaleString('en-US')}${suffix}`,
    [prefix, suffix],
  );

  // show the starting number straight away
  useEffect(() => {
    if (ref.current) ref.current.textContent = format(from);
  }, [from, format]);

  // start counting when visible
  useEffect(() => {
    if (!inView) return;
    const timer = window.setTimeout(() => motionValue.set(to), delay * 1000);
    return () => window.clearTimeout(timer);
  }, [inView, delay, to, motionValue]);

  // write every new value into the text
  useEffect(
    () =>
      spring.on('change', (latest) => {
        if (ref.current) ref.current.textContent = format(latest);
      }),
    [spring, format],
  );

  return <span ref={ref} className={className} aria-label={format(to)} />;
}
