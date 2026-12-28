"use client"

import { CircleHelp } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { LANDING_FAQ_ITEMS } from '@/lib/landing-faq'

const FaqSection = () => {
  return (
    <section id="faq" className="py-14 sm:py-20 bg-snow">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-navy-muted font-semibold mb-4">
            Perguntas Frequentes
          </p>
          <h2 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl mb-4 text-navy">
            Antes de começar
          </h2>
          <p className="text-lg text-navy-muted">
            Não achou sua resposta?{' '}
            <a href="#contact" className="text-navy font-medium underline-offset-4 hover:underline">
              Fale conosco
            </a>
            .
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="space-y-3">
            {LANDING_FAQ_ITEMS.map(item => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="rounded-xl border border-hairline bg-white px-1"
              >
                <AccordionTrigger className="cursor-pointer items-center gap-4 rounded-none bg-transparent py-2 ps-3 pe-4 hover:no-underline data-[state=open]:border-b data-[state=open]:border-hairline">
                  <div className="flex items-center gap-4">
                    <div className="bg-snow-deep text-navy flex size-9 shrink-0 items-center justify-center rounded-lg">
                      <CircleHelp className="size-4" />
                    </div>
                    <span className="text-start font-semibold text-navy text-sm">
                      {item.question}
                    </span>
                  </div>
                </AccordionTrigger>
                {/* forceMount: a resposta vai no HTML inicial, mesmo com o item fechado. */}
                <AccordionContent forceMount className="[[data-state=closed]>&]:hidden px-4 pb-4 pt-3 text-sm text-navy-muted leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}

export { FaqSection }
