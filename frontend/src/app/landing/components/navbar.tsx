"use client"

import Link from 'next/link'
import { AlbaTecLogo } from '@/components/albatec-logo'
import { Button } from '@/components/ui/button'
import { TRIAL_CTA_LABEL } from '@/lib/landing-copy'
import { useLandingCTAClick } from '@/hooks/use-landing-cta-click'

// Navbar enxuta de propósito: só marca, login e a ação principal (sem links que tiram o foco).
export function LandingNavbar() {
  const trackCTA = useLandingCTAClick('cta_navbar_click')

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-hairline bg-snow/90 backdrop-blur-xl supports-[backdrop-filter]:bg-snow/80"
      role="banner"
    >
      <div className="container mx-auto flex h-24 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <AlbaTecLogo href="/" variant="full" height={80} adaptive priority />

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/auth/login"
            className="rounded-md px-3 py-2 text-sm font-medium text-navy hover:text-amethyst transition-colors"
          >
            Login
          </Link>
          <Button asChild className="rounded-md bg-amethyst text-white hover:bg-amethyst-hover">
            <Link href="/auth/register" onClick={() => trackCTA('/auth/register')}>
              <span className="sm:hidden">Teste grátis</span>
              <span className="hidden sm:inline">{TRIAL_CTA_LABEL}</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
