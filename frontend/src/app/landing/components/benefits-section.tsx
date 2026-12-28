'use client'

import Link from 'next/link'
import { ArrowRight, ClipboardCheck, MonitorSmartphone, QrCode, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TRIAL_CTA_LABEL } from '@/lib/landing-copy'
import { useLandingCTAClick } from '@/hooks/use-landing-cta-click'

const benefits = [
  {
    icon: MonitorSmartphone,
    title: 'Atenda mais rápido no pico',
    description: 'PDV feito para toque: o pedido sai em poucos toques, com variações e opcionais sem erro de digitação.',
  },
  {
    icon: QrCode,
    title: 'Pedidos do WhatsApp sem confusão',
    description: 'Cardápio digital com link e QR Code. O cliente escolhe sozinho e o preço já vem certo.',
  },
  {
    icon: ClipboardCheck,
    title: 'Cozinha e salão alinhados',
    description: 'Status de cada pedido em tempo real, no painel e no app do celular. Ninguém fica perguntando.',
  },
  {
    icon: Wallet,
    title: 'Saiba quanto sobrou no fim do dia',
    description: 'Vendas, despesas e caixa no mesmo painel. Decida com números, não com planilha.',
  },
]

export function BenefitsSection() {
  const trackCTA = useLandingCTAClick('cta_what_is_click')

  return (
    <section
      id="beneficios"
      aria-labelledby="benefits-heading"
      className="py-14 sm:py-20 bg-white border-b border-hairline"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <h2
            id="benefits-heading"
            className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl mb-4 text-navy text-balance"
          >
            O que muda no seu restaurante
          </h2>
          <p className="text-lg text-navy-muted leading-relaxed">
            Tudo o que o salão, o balcão e o delivery precisam, em um só sistema.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-10">
          {benefits.map((item) => (
            <div key={item.title} className="rounded-xl border border-hairline bg-snow p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-navy text-snow">
                <item.icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="text-base font-semibold text-navy mb-2">{item.title}</h3>
              <p className="text-sm text-navy-muted leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center gap-4">
          <Button
            size="lg"
            className="bg-amethyst text-white hover:bg-amethyst-hover rounded-md h-12 px-8 text-base font-semibold"
            asChild
          >
            <Link href="/auth/register" onClick={() => trackCTA('/auth/register')}>
              {TRIAL_CTA_LABEL}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Link
            href="/funcionalidades"
            className="text-sm font-medium text-navy underline-offset-4 hover:underline"
          >
            Ver todas as funcionalidades do sistema
          </Link>
        </div>
      </div>
    </section>
  )
}
