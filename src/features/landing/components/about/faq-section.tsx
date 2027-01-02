import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

const faqs = [
  'How does OjaHub stop fake alerts?',
  'Do my customers need to download an app?',
  'What happens after the free trial?',
  'Can I record cash or POS payments?',
  'Does OjaHub work without data?',
];

const Faq = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="bg-white px-6 py-20 md:px-10 lg:py-28">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <div className="text-center md:text-left">
          <h2 className="font-dm-sans text-3xl font-bold leading-tight tracking-tight text-[#202D25] md:text-4xl">
            Questions
            <br />
            traders ask us.
          </h2>

          <p className="mt-3 font-dm-sans text-sm text-[#7A817D]">
            Can't find your answers? We are a message away.
          </p>

          <Button
            variant="outline"
            className="mt-5 h-10 rounded-full border-[#AEB8B1] bg-transparent px-8 text-xs font-normal text-[#202D25] hover:bg-gray-50"
          >
            Contact us
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {faqs.map((question, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={question}
                className="overflow-hidden rounded-2xl bg-[#F3F5F4]"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex min-h-[72px] w-full items-center justify-between gap-4 px-6 py-4 text-left"
                >
                  <span className="font-dm-sans text-sm font-medium text-[#202D25]">
                    {question}
                  </span>

                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white">
                    <ChevronDown
                      className={`size-4 text-[#202D25] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Faq;
