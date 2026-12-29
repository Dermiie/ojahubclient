// [TAXES] "Built for the way your oja trades".
// Desktop (1024px+): five tall photo cards. The one you hover / focus / tap grows wide and shows a
// white caption; the others stay narrow with their name written upwards (Framer Motion flex animation).
// Phone + tablet: a photo grid (2 columns, 3 on tablet) with a caption on each card.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from 'cn';
import balogun from '../assets/markets/balogun.jpg';
import alaba from '../assets/markets/alaba.jpg';
import ariaria from '../assets/markets/ariaria.jpg';
import kantinKwari from '../assets/markets/kantin-kwari.jpg';
import tejuosho from '../assets/markets/tejuosho.jpg';
import { MARKETS } from '../content';
import Reveal from './reveal';
import { H2 } from './section-title';

// photo for each market id
const PHOTOS: Record<(typeof MARKETS)[number]['id'], string> = {
  balogun,
  alaba,
  ariaria,
  'kantin-kwari': kantinKwari,
  tejuosho,
};

export default function MarketsGallery() {
  const [active, setActive] = useState(0);

  return (
    <section className="px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-300">
        <Reveal className="flex flex-col items-center gap-4 text-center lg:flex-row lg:items-start lg:justify-between lg:gap-10 lg:text-left">
          <h2 className={cn(H2, 'max-w-130')}>Built for the way your oja trades.</h2>
          <p className="max-w-82.5 text-b1-medium text-text-secondary lg:max-w-67.5 lg:pt-3 lg:text-b2-medium">
            Bundles, cartons or pieces. Retail or bulk. Cash, credit or transfer. OjaHub fits the market you sell in.
          </p>
        </Reveal>

        {/* ---------- desktop: expanding cards ---------- */}
        <div className="mt-12 hidden h-120 gap-5 lg:flex">
          {MARKETS.map((market, index) => {
            const isActive = active === index;
            return (
              <motion.button
                key={market.id}
                type="button"
                aria-label={`${market.name}, ${market.place}`}
                aria-pressed={isActive}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                animate={{ flexGrow: isActive ? 2.6 : 1 }}
                transition={{
                  opacity: { duration: 0.7, delay: index * 0.09 },
                  y: { duration: 0.7, delay: index * 0.09 },
                  flexGrow: { type: 'spring', stiffness: 170, damping: 24 },
                }}
                className="relative basis-0 cursor-pointer overflow-hidden rounded-[36px] bg-background-muted text-left outline-none focus-visible:ring-3 focus-visible:ring-primary-base/40"
              >
                <motion.img
                  src={PHOTOS[market.id]}
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                  animate={{ scale: isActive ? 1 : 1.12 }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/15 via-transparent to-transparent" />

                <AnimatePresence mode="wait" initial={false}>
                  {isActive ? (
                    <motion.div
                      key="caption"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-x-4 bottom-4 rounded-3xl bg-background-main px-5 py-4"
                    >
                      <p className="text-h5-bold text-text-primary">{market.name}</p>
                      <p className="text-b3-regular text-text-secondary">{market.place}</p>
                    </motion.div>
                  ) : (
                    <motion.span
                      key="label"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="absolute bottom-10 left-1/2 -translate-x-1/2 rotate-180 whitespace-nowrap text-[40px] font-bold tracking-[-0.03em] text-text-inverse [writing-mode:vertical-rl]"
                    >
                      {market.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        {/* ---------- phone + tablet: photo grid ---------- */}
        <div className="mt-10 grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-5 lg:hidden">
          {MARKETS.map((market, index) => (
            <motion.figure
              key={market.id}
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[0.75] overflow-hidden rounded-[26px] bg-background-muted md:rounded-[32px]"
            >
              <img src={PHOTOS[market.id]} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              <figcaption className="absolute inset-x-2.5 bottom-2.5 rounded-2xl bg-background-main px-3.5 py-3 md:inset-x-3 md:bottom-3">
                <p className="text-b2-medium font-bold text-text-primary">{market.name}</p>
                <p className="truncate text-[11px] text-text-secondary">{market.detail}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
