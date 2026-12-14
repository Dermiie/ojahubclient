import {
  CircleCheck,
  CircleX,
  Info,
  LoaderCircle,
  TriangleAlert,
} from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

import { cn } from '@/lib/utils';

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-right"
      closeButton
      visibleToasts={3}
      gap={10}
      offset={{ top: 24, right: 24 }}
      mobileOffset={{ top: 16, left: 16, right: 16 }}
      icons={{
        success: <CircleCheck className="size-5" />,
        error: <CircleX className="size-5" />,
        warning: <TriangleAlert className="size-5" />,
        info: <Info className="size-5" />,
        loading: <LoaderCircle className="size-5 animate-spin" />,
      }}
      toastOptions={{
        // unstyled: sonner keeps its animations, all the looks come from here
        unstyled: true,
        classNames: {
          toast: cn(
            'group flex w-full items-start gap-3 rounded-2xl border border-border-subtle bg-background-main p-4 pr-11 font-sans shadow-toast',
            // a light border in the toast's own colour
            'data-[type=success]:border-primary-light',
            'data-[type=error]:border-error-light',
            'data-[type=warning]:border-warning-light',
            'data-[type=info]:border-secondary-light',
          ),
          // the round coloured bubble around the icon
          icon: cn(
            'relative flex size-9 shrink-0 items-center justify-center rounded-full bg-background-card text-icon-grey',
            'group-data-[type=success]:bg-primary-subtle group-data-[type=success]:text-primary-base',
            'group-data-[type=error]:bg-error-subtle group-data-[type=error]:text-error-base',
            'group-data-[type=warning]:bg-warning-subtle group-data-[type=warning]:text-warning-base',
            'group-data-[type=info]:bg-secondary-light group-data-[type=info]:text-secondary-active',
            'group-data-[type=loading]:bg-primary-subtle group-data-[type=loading]:text-primary-base',
          ),
          content: 'flex min-w-0 flex-1 flex-col gap-0.5 pt-1.5',
          title: 'text-b1-medium font-semibold text-text-primary',
          description: 'text-b2-regular text-text-secondary',
          // optional buttons, e.g. toast("Item removed", { action: { label: "Undo", onClick } })
          actionButton:
            'mt-1 shrink-0 self-center rounded-full bg-primary-base px-3.5 py-1.5 text-b2-medium font-semibold text-text-inverse transition-colors hover:bg-primary-hover',
          cancelButton:
            'mt-1 shrink-0 self-center rounded-full bg-background-card px-3.5 py-1.5 text-b2-medium font-semibold text-text-primary transition-colors hover:bg-background-muted',
          closeButton:
            'absolute top-3 right-3 flex size-7 items-center justify-center rounded-full text-text-tertiary transition-colors hover:bg-background-card hover:text-text-primary [&_svg]:size-3.5',
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
