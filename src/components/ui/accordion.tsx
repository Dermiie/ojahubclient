// [TAXES] shadcn Accordion (base-ui version, same style as the other files in components/ui).
// Used by the FAQ on the Home page.
import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { ChevronDown } from 'lucide-react';
import { cn } from 'cn';

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn('flex w-full flex-col gap-3', className)}
      {...props}
    />
  );
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn('rounded-2xl bg-background-card transition-colors', className)}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          'group/trigger flex flex-1 items-center justify-between gap-4 rounded-2xl px-4 py-[18px] text-left text-b2-medium font-semibold text-text-primary outline-none focus-visible:ring-3 focus-visible:ring-primary-base/30',
          className,
        )}
        {...props}
      >
        {children}
        {/* round white chevron that turns upside down when the item is open */}
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background-main">
          <ChevronDown className="size-4 transition-transform duration-300 group-data-[panel-open]/trigger:rotate-180" />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-out data-ending-style:h-0 data-starting-style:h-0"
      {...props}
    >
      <div className={cn('px-4 pb-5 text-b2-regular text-text-secondary', className)}>
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
