// [TAXES] Footer: tagline + trial button, three link columns, copyright line and the giant faded "OjaHub".
// The big wordmark rises into view as you reach the bottom (Framer Motion).
import { motion } from "framer-motion";
import { Link } from "react-router";
import {
  FOOTER_COLUMNS,
  LINKS,
  scrollToSection,
} from "../../features/landing/content";

const linkClass =
  "text-b1-medium font-medium text-text-inverse transition-colors hover:text-primary-light";

export default function Footer() {
  return (
    <footer className="relative scroll-mt-16 overflow-hidden bg-[#12432A] px-5 pt-14.5 text-text-inverse md:px-8 md:pt-16">
      <div className="mx-auto max-w-275">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="max-w-47 md:max-w-82.5 text-[clamp(1.5rem,2.6vw,2.38rem)] font-bold leading-[1.15] tracking-[-0.035em]">
              Every naira, accounted for.
            </h2>
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="mt-5 md:mt-2.5 inline-block "
            >
              <Link
                to={LINKS.startTrial}
                className="inline-flex h-12.5 items-center rounded-full bg-primary-subtle px-4.75 md:text-b1-medium md:font-bold md:h-14 text-b2-medium font-semibold text-primary-active transition-colors"
              >
                Start 7-day free trial
              </Link>
            </motion.div>
          </div>

          <footer
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-2 gap-y-8.25 md:grid-cols-3 "
          >
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="flex flex-col gap-3.75">
                <h3 className="text-b1-medium md:text-h5-semibold md:font-semibold font-bold text-[#96DFB2]">
                  {column.title}
                </h3>

                {column.links.map((link) =>
                  "id" in link ? (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className={`${linkClass} text-left md:text-h5-semibold text-b1-medium `}
                    >
                      {link.label}
                    </button>
                  ) : "to" in link ? (
                    <Link
                      key={link.label}
                      to={link.to}
                      className={`${linkClass} text-left md:text-h5-semibold text-b1-medium `}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      key={link.label}
                      href={link.href}
                      className={`${linkClass} text-left md:text-h5-semibold text-b1-medium `}
                    >
                      {link.label}
                    </a>
                  ),
                )}
              </div>
            ))}
          </footer>
        </div>

        <div className="mt-14.75 flex flex-col gap-5 border-t border-[#96DFB2] pt-5 text-b2-medium text-text-inverse md:mt-20 md:flex-row md:justify-between">
          <p>© 2026 OjaHub Technologies Ltd, Lagos, Nigeria.</p>
          <p>Payments processed by Paystack</p>
        </div>
      </div>

      {/* giant faded wordmark, cut off at the bottom */}
      <motion.p
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none mx-auto mt-6 h-[clamp(4rem,12.5vw,11rem)] select-none overflow-hidden text-center text-[clamp(6rem,21vw,19rem)] font-bold leading-[0.8] tracking-tighter text-primary-active/60"
      >
        OjaHub
      </motion.p>
    </footer>
  );
}
