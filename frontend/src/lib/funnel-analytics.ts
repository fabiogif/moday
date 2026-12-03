import { sendGtagEvent } from '@/lib/gtag'

/** Eventos do funil de ativação (cadastro → configuração → primeiro pedido → assinatura). */
export type FunnelEvent =
  | 'registration_started'
  | 'registration_completed'
  | 'trial_started'
  | 'restaurant_setup_completed'
  | 'first_product_created'
  | 'menu_published'
  | 'first_order_received'
  | 'first_order_completed'
  // Disparado no backend quando o pagamento é confirmado (webhook) — ver docs/specs/frontend.md
  | 'subscription_converted'

export function trackFunnelEvent(event: FunnelEvent, params: Record<string, unknown> = {}) {
  sendGtagEvent(event, { event_category: 'activation', ...params })
}

/**
 * Dispara cada marco (primeiro produto, primeiro pedido…) uma vez por tenant, só quando ele é concluído
 * depois da primeira leitura neste navegador. Na primeira leitura, o que já está feito vira linha de base
 * sem evento — evita rajada de eventos de restaurantes antigos ou de um segundo dispositivo.
 * ponytail: estado no localStorage (aproximado entre dispositivos); mover para o backend se a contagem exata importar.
 */
export function syncFunnelMilestones(tenantKey: string, done: FunnelEvent[]) {
  if (typeof window === 'undefined') return
  const key = `funnel:${tenantKey}:milestones`
  let recorded: string[] | null = null
  try {
    recorded = JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    recorded = null
  }

  const isBaseline = !Array.isArray(recorded)
  const known = new Set(isBaseline ? [] : recorded)
  const fresh = done.filter((event) => !known.has(event))
  if (!isBaseline) fresh.forEach((event) => trackFunnelEvent(event, { tenant: tenantKey }))

  try {
    localStorage.setItem(key, JSON.stringify([...known, ...fresh]))
  } catch {
    // storage indisponível
  }
}
