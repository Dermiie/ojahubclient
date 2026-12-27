// [TAXES] React Bits "SpotlightCard": a soft light that follows the mouse across the card.
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from 'cn';

export default function SpotlightCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, on: false });

  const move = (event: React.MouseEvent<HTMLDivElement>) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    setSpot({ x: event.clientX - box.left, y: event.clientY - box.top, on: true });
  };

  return (
    <div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={() => setSpot((current) => ({ ...current, on: false }))}
      className={cn('relative overflow-hidden', className)}
    >
      {/* the light: its position follows the mouse (set with CSS variables) */}
      <div
        aria-hidden="true"
        style={{ '--x': `${spot.x}px`, '--y': `${spot.y}px` } as CSSProperties}
        className={cn(
          'pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_var(--x)_var(--y),rgb(255_255_255/0.2),transparent_55%)] transition-opacity duration-300',
          spot.on ? 'opacity-100' : 'opacity-0',
        )}
      />
      {children}
    </div>
  );
}
