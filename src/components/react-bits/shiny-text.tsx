// [TAXES] React Bits "ShinyText": a glint of light that keeps sweeping across the text.
// Colours come from CSS variables so callers can pass token classes, for example:
//   className="[--shine-a:var(--color-brand-forest)] [--shine-b:white]"
import { motion } from 'framer-motion';
import { cn } from 'cn';

export default function ShinyText({
  text,
  speed = 2.8,
  className,
}: {
  text: string;
  /** seconds for one sweep */
  speed?: number;
  className?: string;
}) {
  return (
    <motion.span
      className={cn(
        'inline-block bg-[linear-gradient(110deg,var(--shine-a)_35%,var(--shine-b)_50%,var(--shine-a)_65%)] bg-[length:250%_100%] bg-clip-text text-transparent',
        className,
      )}
      initial={{ backgroundPosition: '150% 50%' }}
      animate={{ backgroundPosition: ['150% 50%', '-50% 50%'] }}
      transition={{ duration: speed, ease: 'linear', repeat: Infinity, repeatDelay: 0.6 }}
    >
      {text}
    </motion.span>
  );
}
