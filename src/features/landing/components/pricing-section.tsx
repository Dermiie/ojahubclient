// [TAXES] "One price. Every feature." - three plans. The yearly card is dark and has a shiny "Best value" badge.
// Cards fade up one after another, lift on hover, and the prices count up (React Bits CountUp).
import { motion } from "framer-motion";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import CountUp from "@/components/react-bits/count-up";
import ShinyText from "@/components/react-bits/shiny-text";
import { cn } from "cn";
import { LINKS, PLANS } from "../content";
import Reveal from "./reveal";
import { H2 } from "./section-title";

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="scroll-mt-16 bg-background-card px-5 py-16 md:px-8 md:py-24"
    >
      <div className="mx-auto max-w-275">
        <Reveal className="mx-auto flex max-w-190 flex-col items-center text-center">
          <h2 className={H2}>One price. Every feature.</h2>
          <p className="mt-3 max-w-82.5 text-b1-medium text-text-secondary">
            Start with 7 days free. No card needed. Pick a plan when you’re
            ready
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 md:mt-14 lg:grid-cols-3 lg:items-center lg:gap-6">
          {PLANS.map((plan, index) => (
            <motion.article
              key={plan.id}
              initial={{ opacity: 0, y: 44 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -8 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.7,
                delay: index * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={cn(
                "w-full rounded-3xl border p-6 shadow-[0_1px_0_rgb(0_0_0/0.02)] md:p-7",
                plan.featured
                  ? "border-[#12432A] bg-[#12432A] text-text-inverse shadow-[0_28px_60px_-28px_rgb(18_67_42/0.7)] lg:py-9"
                  : "border-border-subtle bg-background-main text-text-primary",
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-h5-medium">{plan.name}</h3>
                {plan.featured && (
                  <span className="rounded-full bg-primary-light px-2.5 py-1 text-[11px] font-medium">
                    <ShinyText
                      text="Best value"
                      className="[--shine-a:var(--color-text-primary)] [--shine-b:var(--color-primary-base)]"
                    />
                  </span>
                )}
              </div>

              <p className="mt-5 flex items-baseline gap-1.5">
                <CountUp
                  to={plan.amount}
                  prefix="₦"
                  duration={0.2}
                  className="text-[clamp(2.2rem,3.1vw,2.75rem)] font-bold leading-none tracking-tighter"
                />
                <span
                  className={cn(
                    "whitespace-nowrap text-b2-medium",
                    plan.featured
                      ? "text-text-inverse/85"
                      : "text-text-secondary",
                  )}
                >
                  {plan.unit}
                </span>
              </p>
              <p
                className={cn(
                  "mt-4 text-b3-regular",
                  plan.featured
                    ? "text-text-inverse/85"
                    : "text-text-secondary",
                )}
              >
                {plan.note}
              </p>

              <Link
                to={LINKS.startTrial}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "mt-6 h-12 w-full text-b2-medium font-bold transition-colors",
                  plan.featured
                    ? "border-transparent bg-primary-light text-[#12432A] hover:bg-background-main"
                    : "border-text-primary/60 text-text-primary hover:bg-background-card",
                )}
              >
                Start free trial
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
