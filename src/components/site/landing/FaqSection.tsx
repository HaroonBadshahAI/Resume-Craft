import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { BRAND } from '../../../config/brand';
import { Link } from '../../../lib/router';
import { LANDING_FAQ_ITEMS } from './landing-data';

export const FaqSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(LANDING_FAQ_ITEMS[0].id);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#0E1526]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            FAQ Index
          </p>
          <h2
            id="faq-heading"
            className="font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
          >
            Questions, answered plainly.
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {BRAND.storageNotice}
          </p>
          <div className="pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
            >
              <span>Still have a question? Contact us</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-8 divide-y divide-[#E5E7EB] dark:divide-[#243049] border-y border-[#E5E7EB] dark:border-[#243049]">
          {LANDING_FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  data-testid={`faq-toggle-${item.id}`}
                  onClick={() => toggle(item.id)}
                  className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1] shrink-0 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#3B5BDB] dark:group-hover:text-[#748FFC] transition-colors">
                      {item.question}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#475569] dark:text-[#CBD5E1] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="pl-7 pb-5 pr-8 space-y-2.5 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                        <p>{item.answer}</p>
                        {item.linkTo && item.linkLabel && (
                          <Link
                            to={item.linkTo}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
                          >
                            <span>{item.linkLabel}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
