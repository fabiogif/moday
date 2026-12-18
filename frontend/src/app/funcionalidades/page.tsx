import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { AlbaTecLogo } from '@/components/albatec-logo'
import { FEATURE_GROUPS, type ShowcaseFeature } from '@/lib/feature-showcase'
import { TRIAL_CTA_LABEL } from '@/lib/landing-copy'
import { SITE_NAME, SITE_URL } from '@/lib/site-config'
import { TRIAL_DAYS } from '@/lib/subscription'
import { cn } from '@/lib/utils'
import { FeatureVisual } from './feature-visual'

export const metadata: Metadata = {
  title: 'Funcionalidades — Sistema para Restaurantes',
  description:
    'PDV touch-first, cardápio digital, pedidos de todos os canais, mesas, financeiro, relatórios, fidelidade e app para celular: veja o que dá para fazer com o Alba Tec.',
  alternates: { canonical: '/funcionalidades' },
  openGraph: {
    title: `Funcionalidades | ${SITE_NAME}`,
    description: 'O que o sistema faz em cada etapa da operação do restaurante.',
    url: `${SITE_URL}/funcionalidades`,
    type: 'website',
  },
  robots: { index: true, follow: true },
}

/** Depois deste grupo entra a chamada intermediária para quem já se convenceu. */
const INLINE_CTA_AFTER_GROUP = 1

function TrialButton({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      href="/auth/register"
      className={cn(
        'inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium',
        inverted ? 'bg-white text-zinc-900 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-zinc-700'
      )}
    >
      {TRIAL_CTA_LABEL}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  )
}

function FeatureRow({ feature, reverse }: { feature: ShowcaseFeature; reverse: boolean }) {
  const text = (
    <>
      <h3 id={`titulo-${feature.id}`} className="mb-3 text-xl font-semibold sm:text-2xl">
        {feature.title}
      </h3>
      <p className="mb-4 leading-relaxed text-zinc-600">{feature.userDescription}</p>
      <p className="mb-5 rounded-lg border-l-4 border-orange-500 bg-orange-50 px-4 py-3 text-sm text-zinc-800">
        <span className="font-semibold">Resultado: </span>
        {feature.benefit}
      </p>
      <ul className="space-y-2">
        {feature.highlights.map((item) => (
          <li key={item} className="flex gap-2 text-sm text-zinc-600">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </>
  )

  if (!feature.visual) {
    return (
      <article
        id={`funcionalidade-${feature.id}`}
        aria-labelledby={`titulo-${feature.id}`}
        className="rounded-xl border border-zinc-200 bg-white p-6"
      >
        {text}
      </article>
    )
  }

  return (
    <article
      id={`funcionalidade-${feature.id}`}
      aria-labelledby={`titulo-${feature.id}`}
      className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12"
    >
      <div className={cn(reverse && 'lg:order-2')}>{text}</div>
      <div className={cn(reverse && 'lg:order-1')}>
        <FeatureVisual visual={feature.visual} />
      </div>
    </article>
  )
}

export default function FuncionalidadesPage() {
  let rowIndex = 0

  return (
    <div className="min-h-screen bg-stone-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
          <AlbaTecLogo href="/" variant="icon" width={80} height={80} className="shrink-0" />
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/#pricing" className="text-zinc-600 hover:text-zinc-900">
              Planos
            </Link>
            <Link href="/blog" className="text-zinc-600 hover:text-zinc-900">
              Blog
            </Link>
            <Link href="/auth/register" className="text-zinc-900 underline-offset-4 hover:underline">
              Teste grátis
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <header className="mb-12 max-w-3xl">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.18em] text-orange-600">Funcionalidades</p>
          <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Tudo que o seu restaurante usa no dia a dia, num só sistema
          </h1>
          <p className="mb-8 text-lg text-zinc-500">
            Do pedido no balcão ao fechamento do caixa: veja o que dá para fazer em cada parte da operação.
          </p>
          <TrialButton />
        </header>

        <nav aria-label="Partes da operação" className="mb-16">
          <ul className="flex flex-wrap gap-2">
            {FEATURE_GROUPS.map((group) => (
              <li key={group.id}>
                <a
                  href={`#${group.id}`}
                  className="inline-flex rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-sm text-zinc-700 hover:border-zinc-400"
                >
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-20">
          {FEATURE_GROUPS.map((group, groupIndex) => {
            const withVisual = group.features.filter((f) => f.visual)
            const withoutVisual = group.features.filter((f) => !f.visual)
            return (
              <div key={group.id} className="space-y-20">
                <section id={group.id} aria-labelledby={`grupo-${group.id}`} className="scroll-mt-24">
                  <div className="mb-10 max-w-2xl border-t border-zinc-200 pt-10">
                    <h2 id={`grupo-${group.id}`} className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl">
                      {group.title}
                    </h2>
                    <p className="text-zinc-500">{group.description}</p>
                  </div>
                  <div className="space-y-16">
                    {withVisual.map((feature) => (
                      <FeatureRow key={feature.id} feature={feature} reverse={rowIndex++ % 2 === 1} />
                    ))}
                  </div>
                  {withoutVisual.length > 0 && (
                    <div className={cn('grid gap-6 md:grid-cols-2 lg:grid-cols-3', withVisual.length > 0 && 'mt-16')}>
                      {withoutVisual.map((feature) => (
                        <FeatureRow key={feature.id} feature={feature} reverse={false} />
                      ))}
                    </div>
                  )}
                </section>

                {groupIndex === INLINE_CTA_AFTER_GROUP && (
                  <aside
                    aria-label="Teste grátis"
                    className="flex flex-col items-start justify-between gap-4 rounded-xl bg-zinc-900 p-8 text-white sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-lg font-semibold">Quer ver isso no seu restaurante?</p>
                      <p className="text-sm text-zinc-300">
                        Teste por {TRIAL_DAYS} dias nos planos Básico e Premium, sem cartão de crédito.
                      </p>
                    </div>
                    <TrialButton inverted />
                  </aside>
                )}
              </div>
            )
          })}
        </div>

        <aside className="mt-20 max-w-3xl rounded-xl border border-zinc-200 bg-white p-8">
          <h2 className="mb-2 text-xl font-bold">Pronto para organizar a operação?</h2>
          <p className="mb-6 text-zinc-500">
            PDV, cardápio digital, financeiro e app para celular num só lugar. Comece hoje e configure no seu ritmo.
          </p>
          <div className="flex flex-wrap gap-3">
            <TrialButton />
            <Link
              href="/demo/menu"
              className="rounded-md border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Ver cardápio de demonstração
            </Link>
          </div>
        </aside>
      </main>

      <footer className="border-t border-zinc-200 py-8 text-center text-sm text-zinc-500">
        <Link href="/" className="underline-offset-2 hover:text-zinc-900 hover:underline">
          Voltar ao início
        </Link>
      </footer>
    </div>
  )
}
