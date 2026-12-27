// [TAXES] React Bits "BlurText": words (or letters) fade in out of a blur, one after another.
// Used for the big headlines on the Home page.
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { cn } from 'cn';

type BlurTextProps = {
  text: string;
  className?: string;
  /** split the text by whole words or by single letters */
  animateBy?: 'words' | 'letters';
  /** which side the text drops in from */
  direction?: 'top' | 'bottom';
  /** wait (ms) between one word and the next */
  delay?: number;
  /** seconds for each half of the animation */
  stepDuration?: number;
  /** extra seconds before the first word starts */
  startDelay?: number;
};

export default function BlurText({
  text,
  className,
  animateBy = 'words',
  direction = 'top',
  delay = 120,
  stepDuration = 0.35,
  startDelay = 0,
}: BlurTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // starts when the headline scrolls into view (and only the first time)
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const pieces = animateBy === 'words' ? text.split(' ') : text.split('');
  const offset = direction === 'top' ? -40 : 40;

  return (
    <span ref={ref} aria-label={text} className={cn('inline-flex flex-wrap justify-center', className)}>
      {pieces.map((piece, index) => (
        <motion.span
          key={`${piece}-${index}`}
          aria-hidden="true"
          className="inline-block will-change-[transform,filter,opacity]"
          initial={{ filter: 'blur(10px)', opacity: 0, y: offset }}
          animate={
            inView
              ? { filter: ['blur(10px)', 'blur(5px)', 'blur(0px)'], opacity: [0, 0.5, 1], y: [offset, -offset / 8, 0] }
              : { filter: 'blur(10px)', opacity: 0, y: offset }
          }
          transition={{
            duration: stepDuration * 2,
            times: [0, 0.5, 1],
            delay: startDelay + (index * delay) / 1000,
            ease: 'easeOut',
          }}
        >
          {piece === ' ' ? '\u00A0' : piece}
          {animateBy === 'words' && index < pieces.length - 1 && '\u00A0'}
        </motion.span>
      ))}
    </span>
  );
}
