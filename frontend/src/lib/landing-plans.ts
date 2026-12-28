import { buildApiUrl } from '@/lib/api-config'
import type { PublicPlanFeatures } from '@/lib/plan-features'

export interface LandingPlan extends PublicPlanFeatures {
  id: number
  name: string
  url: string
  price: number | string
  description: string | null
}

export const STATIC_PLANS: LandingPlan[] = [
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

export function normalizePlan(plan: LandingPlan): LandingPlan {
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

const PLANS_REVALIDATE_SECONDS = 3600
const PLANS_TIMEOUT_MS = 3000

/** Planos públicos para o HTML inicial da landing; sem API (ex.: build no CI) usa STATIC_PLANS. */
export async function getLandingPlans(): Promise<LandingPlan[]> {
  try {
    const response = await fetch(buildApiUrl('/api/public/plans', { server: true }), {
      headers: { Accept: 'application/json' },
      next: { revalidate: PLANS_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(PLANS_TIMEOUT_MS),
    })
    if (!response.ok) return STATIC_PLANS

    const body: { data?: LandingPlan[] } = await response.json()
    return Array.isArray(body.data) && body.data.length > 0
      ? body.data.map(normalizePlan)
      : STATIC_PLANS
  } catch {
    return STATIC_PLANS
  }
}

/** Ofertas schema.org com os mesmos preços exibidos na seção de planos. */
export function buildPlanOffersJsonLd(plans: LandingPlan[], url: string) {
  return plans.map((plan) => ({
    '@type': 'Offer',
    name: plan.name,
    price: Number(plan.price).toFixed(2),
    priceCurrency: 'BRL',
    ...(plan.description ? { description: plan.description } : {}),
    url,
  }))
}
