import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';

// Same height as the app header (navbar is h-[80px]).
// Scroll further than this and the button shows.
const HEADER_HEIGHT = 80;

const isPastHeader = () => window.scrollY > HEADER_HEIGHT;

/**
 * Round "back to top" button for phones and tablets. Mounted once in the
 * root layout, so every page gets it.
 *
 * Where it sits:
 * - By default just above the dashboard's bottom menu (bottom-20).
 * - If the page has a fixed bar at the bottom marked with `data-bottom-bar`
 *   (e.g. "Save product"), it moves higher (bottom-40) so it never covers it.
 */
export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(isPastHeader);

  useEffect(() => {
    const onScroll = () => setIsVisible(isPastHeader());

    // passive: tells the browser we never block scrolling, so it stays smooth
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    // Respect users who turned off animations in their phone settings
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <Button
      type="button"
      size="icon-lg"
      aria-label="Scroll to top"
      onClick={scrollToTop}
      // inert: while hidden it can't be tapped or reached with the keyboard
      inert={!isVisible}
      className={cn(
        'fixed right-4 bottom-20 z-30 size-11 bg-primary-base text-text-inverse shadow-floating hover:bg-primary-hover lg:hidden',
        // lift it above a page's own bottom bar
        '[body:has([data-bottom-bar])_&]:bottom-40',
        // fade and slide in and out
        'transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none',
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
      )}
    >
      <ArrowUp className="size-5" />
    </Button>
  );
}
