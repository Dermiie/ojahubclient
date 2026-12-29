// [TAXES] "Stop checking alerts. Start trading." - the green call-to-action band.
// The two curved bands on the right drift slowly (Framer Motion); the headline and buttons fade up.
import { motion } from "framer-motion";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { LINKS } from "../../features/landing/content";
import Reveal from "../../features/landing/components/reveal";

export default function CtaSection() {
  return (
    <section className="px-5 pb-16 md:px-8 md:pb-24">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-275 overflow-hidden rounded-[32px] bg-primary-hover px-6 py-12 text-text-inverse md:px-16 md:py-20"
      >
        {/* decoration: two curved bands */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 330 340"
          preserveAspectRatio="xMaxYMid slice"
          className="pointer-events-none absolute bottom-0 right-0 h-full w-full md:w-[48%]"
          animate={{ x: [0, -14, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M150 0 C 215 70 250 160 215 245 C 200 285 175 315 150 340 L 255 340 C 290 300 300 280 308 245 C 330 160 280 60 215 0 Z"
            className="fill-white/20"
          />
          <path
            d="M250 0 C 315 60 345 160 300 250 C 285 285 262 315 235 340 L 330 340 L 330 0 Z"
            className="fill-white/10"
          />
        </motion.svg>

        <div className="relative max-w-130">
          <Reveal>
            <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.045em]">
              Stop checking alerts. Start trading.
            </h2>
            <p className="mt-3 max-w-75 text-b2-regular text-text-inverse/90 md:hidden">
              Try OjaHub free for 7 days. No card needed.
            </p>
          </Reveal>
          <Reveal
            delay={0.12}
            className="mt-7 flex flex-col gap-3 sm:flex-row md:mt-9"
          >
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                to={LINKS.startTrial}
                className={cn(
                  buttonVariants(),
                  "h-12 w-full bg-primary-subtle px-7 text-b2-medium font-semibold text-text-primary hover:bg-background-main sm:w-auto",
                )}
              >
                Start free trial
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                to={LINKS.signIn}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-12 w-full border-white/60 bg-transparent px-7 text-b2-medium font-medium text-text-inverse hover:bg-white/10 sm:w-auto",
                )}
              >
                Sign In
              </Link>
            </motion.div>
          </Reveal>
        </div>
      </motion.div>
    </section>
  );
}
