// [TAXES] "Questions traders ask us." - shadcn Accordion (smooth height animation, round chevron).
// The first question starts open (as in the mobile design). Rows fade in one after another.
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { FAQS, scrollToSection } from "../../features/landing/content";
import Reveal from "../../features/landing/components/reveal";
import { H2 } from "../../features/landing/components/section-title";

export default function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-16 px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-275 gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <Reveal className="lg:pt-4">
          <h2 className={cn(H2, "max-w-90")}>Questions traders ask us.</h2>
          <p className="mt-4 text-b2-regular text-text-secondary">
            Can’t find your answers? We are a message away.
          </p>
          <button
            type="button"
            onClick={() => scrollToSection("contact")}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-5 h-12 w-full border-text-primary/60 px-8 text-b2-medium font-medium text-text-primary hover:bg-background-card lg:w-auto",
            )}
          >
            Contact us
          </button>
        </Reveal>

        <Accordion defaultValue={["faq-0"]}>
          {FAQS.map((item, index) => (
            <Reveal key={item.q} delay={index * 0.07} y={20}>
              <AccordionItem value={`faq-${index}`}>
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            </Reveal>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
