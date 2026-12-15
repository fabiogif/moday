"use client"

import { Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ApiClient from '@/lib/api-client'
import { cn } from '@/lib/utils'
import { TRIAL_DAYS } from '@/lib/subscription'
import { trackLandingCTAClick } from '@/lib/landing-analytics'
import { PlanFeaturesList } from '@/components/plan-features-list'
import type { PublicPlanFeatures } from '@/lib/plan-features'

interface Plan extends PublicPlanFeatures {
  id: number
  name: string
  url: string
  price: number | string
  description: string | null
}

const STATIC_PLANS: Plan[] = [
  {
    id: 1,
    name: 'Grátis',
    url: 'gratis',
    price: 0,
    description: 'Perfeito para testar o sistema',
    max_users: 1,
    max_products: 50,
    max_orders_per_month: 30,
    has_marketing: false,
    has_order_completion_email: false,
    has_reports: false,
    details: [
      { id: 1, name: 'Painel administrativo básico', plan_id: 1 },
      { id: 2, name: 'Cardápio digital', plan_id: 1 },
    ],
  },
  {
    id: 2,
    name: 'Básico',
    url: 'basico',
    price: 49.9,
    description: 'Perfeito para pequenos negócios começando',
    max_users: 5,
    max_products: 100,
    max_orders_per_month: 100,
    has_marketing: true,
    has_order_completion_email: true,
    has_reports: true,
    details: [
      { id: 3, name: 'Painel administrativo completo', plan_id: 2 },
      { id: 4, name: 'Cardápio digital personalizado', plan_id: 2 },
      { id: 5, name: 'Suporte por e-mail', plan_id: 2 },
    ],
  },
  {
    id: 3,
    name: 'Premium',
    url: 'premium',
    price: 99.9,
    description: 'Solução completa para grandes operações',
    max_users: null,
    max_products: null,
    max_orders_per_month: null,
    has_marketing: true,
    has_order_completion_email: true,
    has_reports: true,
    details: [
      { id: 6, name: 'Suporte prioritário via WhatsApp', plan_id: 3 },
      { id: 7, name: 'Múltiplos usuários e permissões', plan_id: 3 },
      { id: 8, name: 'Integrações com delivery', plan_id: 3 },
      { id: 9, name: 'Personalização completa da marca', plan_id: 3 },
      { id: 10, name: 'Relatórios avançados e exportação', plan_id: 3 },
      { id: 11, name: 'Controle de estoque inteligente', plan_id: 3 },
    ],
  },
]

function normalizePlan(plan: Plan): Plan {
  return {
    ...plan,
    price: typeof plan.price === 'string' ? parseFloat(plan.price) : plan.price,
    max_users: plan.max_users ?? null,
    max_products: plan.max_products ?? null,
    max_orders_per_month: plan.max_orders_per_month ?? null,
    has_marketing: Boolean(plan.has_marketing),
    has_order_completion_email: Boolean(plan.has_order_completion_email),
    has_reports: Boolean(plan.has_reports),
    details: plan.details ?? [],
  }
}

export function PricingSection() {
  const router = useRouter()
  const [isYearly, setIsYearly] = useState(false)
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await ApiClient.get<Plan[]>('/api/public/plans')
        if (response?.data) {
          const rawPlans = Array.isArray(response.data) ? response.data : []
          setPlans(rawPlans.map(normalizePlan))
        }
      } catch {
        setPlans(STATIC_PLANS)
      } finally {
        setLoading(false)
      }
    }

    fetchPlans()
  }, [])

  const handleSelectPlan = (planId: number) => {
    trackLandingCTAClick('cta_pricing_click', `/auth/register?plan=${planId}`)
    router.push(`/auth/register?plan=${planId}`)
  }

  const isPopular = (index: number) => index === 1

  if (loading) {
    return (
      <section id="pricing" className="py-14 sm:py-20 bg-snow">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-navy/40 mx-auto"></div>
            <p className="text-navy-muted mt-2">Carregando planos...</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="pricing" className="py-14 sm:py-20 bg-snow">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <p className="text-[11px] uppercase tracking-[0.22em] text-navy-muted font-semibold mb-4">
            Planos e Preços
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-navy sm:text-5xl mb-4">
            Simples, transparente e sem surpresas
          </h2>
          <p className="text-lg text-muted-foreground mb-3">
            Escolha o plano ideal para o seu negócio. Comece grátis e escale quando precisar.
          </p>
          <p className="text-sm font-medium text-navy mb-6">
            Planos Básico e Premium incluem {TRIAL_DAYS} dias de teste grátis com acesso completo. Sem cartão de crédito.
          </p>

          <div className="flex items-center justify-center mb-2">
            <ToggleGroup
              type="single"
              value={isYearly ? 'yearly' : 'monthly'}
              onValueChange={(value) => setIsYearly(value === 'yearly')}
              className="bg-secondary text-secondary-foreground border-none rounded-full p-1 cursor-pointer shadow-none"
            >
              <ToggleGroupItem
                value="monthly"
                className="data-[state=on]:bg-navy data-[state=on]:text-white border-transparent border px-6 !rounded-full text-navy-muted hover:bg-transparent hover:text-navy data-[state=on]:hover:text-white cursor-pointer transition-colors"
              >
                Mensal
              </ToggleGroupItem>
              <ToggleGroupItem
                value="yearly"
                className="data-[state=on]:bg-navy data-[state=on]:text-white border-transparent border px-6 !rounded-full text-navy-muted hover:bg-transparent hover:text-navy data-[state=on]:hover:text-white cursor-pointer transition-colors"
              >
                Anual
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {isYearly ? (
            <p className="text-sm font-medium text-navy">
              Economize 20% com o plano anual
            </p>
          ) : (
            <p className="text-sm text-navy-muted">
              Troque para anual e <span className="text-navy font-semibold">economize 20%</span>
            </p>
          )}
        </div>

        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:flex-nowrap gap-4 lg:gap-3 items-stretch">
            {plans.map((plan, index) => {
              const popular = isPopular(index)
              const isFree = Number(plan.price) === 0

              return (
                <div
                  key={plan.url || `plan-${index}`}
                  className={cn(
                    'relative flex flex-1 min-w-0 flex-col rounded-2xl border p-5 xl:p-6 transition-colors flow-reveal-up',
                    popular
                      ? 'border-amethyst bg-white ring-1 ring-amethyst shadow-md shadow-amethyst/10'
                      : 'border-hairline bg-white hover:border-navy/25'
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amethyst px-4 py-1 text-xs font-semibold text-white">
                        <Zap className="h-3 w-3" aria-hidden />
                        Mais escolhido
                      </span>
                    </div>
                  )}

                  <div className="mb-6">
                    <div className="text-lg font-bold tracking-tight mb-1 text-navy">
                      {plan.name}
                    </div>
                    <div className="text-sm text-navy-muted">
                      {plan.description || 'Plano completo para seu negócio'}
                    </div>
                  </div>

                  <div className="mb-5">
                    <div className="flex items-end gap-1">
                      {isFree ? (
                        <span className="text-3xl xl:text-4xl font-bold text-navy">Grátis</span>
                      ) : (
                        <>
                          <span className="text-sm self-start mt-2 text-navy-muted">R$</span>
                          <span className="text-3xl xl:text-4xl font-bold tabular-nums text-navy">
                            {isYearly
                              ? (Number(plan.price) * 0.8).toFixed(2)
                              : Number(plan.price).toFixed(2)}
                          </span>
                          <span className="text-sm mb-1 text-navy-muted">/mês</span>
                        </>
                      )}
                    </div>
                    {!isFree && isYearly && (
                      <p className="text-xs mt-1 text-navy-muted">
                        Cobrado anualmente · R$ {(Number(plan.price) * 12 * 0.8).toFixed(2)}/ano
                      </p>
                    )}
                    {isFree && (
                      <p className="text-xs mt-1 text-navy-muted">Para sempre, sem cartão</p>
                    )}
                    {!isFree && (
                      <p className="text-xs font-medium text-navy mt-1">
                        {TRIAL_DAYS} dias de teste grátis
                      </p>
                    )}
                  </div>

                  <Button
                    onClick={() => handleSelectPlan(plan.id)}
                    className={cn(
                      'w-full cursor-pointer mb-6 rounded-md h-11 text-sm font-semibold transition-colors',
                      popular
                        ? 'bg-amethyst text-white hover:bg-amethyst-hover'
                        : 'border-navy bg-transparent text-navy hover:bg-navy/5'
                    )}
                    variant={popular ? 'default' : 'outline'}
                    size="lg"
                  >
                    {isFree ? 'Começar de graça' : 'Iniciar teste grátis'}
                  </Button>

                  <PlanFeaturesList plan={plan} highlight={popular} />
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-navy-muted">
            Precisa de recursos personalizados?{' '}
            <a href="#contact" className="text-navy underline decoration-navy/30 hover:decoration-navy transition-colors">
              Entre em contato com nossa equipe
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
