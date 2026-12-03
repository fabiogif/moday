type Gtag = (...args: unknown[]) => void

/**
 * Envia um evento ao Google Analytics se o gtag estiver carregado (GoogleAnalyticsHead no layout raiz).
 * Nunca lança: analytics não pode quebrar fluxo de cadastro/navegação.
 */
export function sendGtagEvent(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return
  const gtag = (window as Window & { gtag?: Gtag }).gtag
  if (typeof gtag !== 'function') return
  try {
    gtag('event', event, params)
  } catch {
    // ignorar
  }
}
