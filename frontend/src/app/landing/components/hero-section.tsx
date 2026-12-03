"use client"

import { useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TRIAL_CTA_LABEL, TRIAL_MICRO_COPY } from '@/lib/landing-copy'
import {
  getVariantFromQuery,
  persistLandingVariant,
  resolveLandingVariant,
} from '@/lib/landing-variants'
import { useLandingCTAClick } from '@/hooks/use-landing-cta-click'
import { HeroProductAnimation } from './hero-product-animation'

export function HeroSection() {
  const searchParams = useSearchParams()
  const variant = resolveLandingVariant(searchParams)
  const trackCTA = useLandingCTAClick('cta_hero_click', variant.id)

  useEffect(() => {
    const queryVariant = getVariantFromQuery(searchParams)
    if (queryVariant) persistLandingVariant(queryVariant)
  }, [searchParams])

  return (
    <section
      id="inicio"
      aria-label="Apresentação do Alba Tec, sistema de gestão para restaurantes"
      className="bg-snow pt-12 sm:pt-20 pb-12 sm:pb-20 border-b border-hairline"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-6 grid-cols-1 lg:grid-cols-2 lg:gap-10 xl:gap-12">

          {/* Left column */}
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <span className="w-7 h-px bg-navy flex-shrink-0" />
              <p className="text-[11px] uppercase tracking-[0.22em] text-navy-muted font-medium">
                Alba Tec · Sistema para Restaurantes
              </p>
            </div>

            <h1 className="mb-5 text-4xl sm:text-5xl lg:text-5xl xl:text-[3.4rem] font-bold tracking-tight leading-[1.08] text-navy text-balance">
              {variant.title}
            </h1>

            <p className="mb-7 max-w-lg text-lg text-navy-muted leading-relaxed">
              {variant.subtitle}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                size="lg"
                className="bg-amethyst text-white hover:bg-amethyst-hover rounded-md h-12 px-8 text-base font-semibold transition-colors"
                asChild
              >
                <Link href="/auth/register" className="flex items-center gap-2" onClick={() => trackCTA('/auth/register')}>
                  {TRIAL_CTA_LABEL}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <p className="mt-3.5 text-sm text-navy-muted">{TRIAL_MICRO_COPY}</p>
          </div>

          {/* Right column — product animation */}
          <div className="flow-reveal-up [animation-delay:200ms]">
            <HeroProductAnimation />
          </div>

        </div>
      </div>
    </section>
  )
}
