"use client"

import Link from 'next/link'
import { ArrowRight, Mail, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TRIAL_CTA_LABEL, TRIAL_MICRO_COPY } from '@/lib/landing-copy'
import { SITE_CONTACT } from '@/lib/site-config'
import { useLandingCTAClick } from '@/hooks/use-landing-cta-click'

export function CTASection() {
  const trackCTA = useLandingCTAClick('cta_final_click')

  return (
    <section data-landing-band="navy" className="py-16 sm:py-20 bg-navy">
      <div className="container mx-auto px-4 lg:px-8 text-center">
        <h2 className="mx-auto max-w-3xl text-3xl sm:text-5xl font-bold tracking-tight text-balance text-snow mb-5">
          Seu próximo pico já pode ser diferente.
        </h2>
        <p className="mx-auto max-w-xl text-lg text-snow/70 leading-relaxed mb-8">
          Cadastre o restaurante, publique o cardápio e faça o primeiro pedido pelo sistema ainda hoje.
        </p>

        <Button
          size="lg"
          className="h-12 rounded-md bg-amethyst px-8 text-base font-semibold text-white hover:bg-amethyst-hover"
          asChild
        >
          <Link href="/auth/register" onClick={() => trackCTA('/auth/register')}>
            {TRIAL_CTA_LABEL}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <p className="mt-4 text-sm text-snow/70">{TRIAL_MICRO_COPY}</p>

        <div id="contact" className="mx-auto mt-12 max-w-xl border-t border-snow/15 pt-8">
          <p className="text-snow font-semibold mb-4">Ficou com dúvida? Fale com a gente.</p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              variant="outline"
              size="lg"
              className="h-11 rounded-md border-snow/70 bg-transparent px-6 text-snow hover:bg-snow/10 hover:text-snow"
              asChild
            >
              <a href={SITE_CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-4 w-4" aria-hidden />
                Falar no WhatsApp
              </a>
            </Button>
            <a
              href={`mailto:${SITE_CONTACT.email}`}
              className="inline-flex items-center gap-2 text-sm text-snow/80 underline-offset-4 hover:text-snow hover:underline"
            >
              <Mail className="h-4 w-4" aria-hidden />
              {SITE_CONTACT.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
