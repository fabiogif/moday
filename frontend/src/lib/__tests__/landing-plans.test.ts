import { buildPlanOffersJsonLd, getLandingPlans, STATIC_PLANS } from '../landing-plans'

describe('landing-plans', () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('deve usar os planos da API quando ela responde', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: [{ id: 9, name: 'Novo', url: 'novo', price: '59.90', description: null }] }),
    })

    const plans = await getLandingPlans()

    expect(plans).toHaveLength(1)
    expect(plans[0]).toMatchObject({ id: 9, name: 'Novo', price: 59.9, details: [] })
  })

  it.each([
    ['falha de rede', () => jest.fn().mockRejectedValue(new Error('offline'))],
    ['resposta de erro', () => jest.fn().mockResolvedValue({ ok: false })],
    ['lista vazia', () => jest.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [] }) })],
  ])('deve usar os planos estáticos em caso de %s', async (_caso, criarFetch) => {
    global.fetch = criarFetch()
    await expect(getLandingPlans()).resolves.toBe(STATIC_PLANS)
  })

  it('deve gerar uma oferta por plano com o preço exibido', () => {
    const offers = buildPlanOffersJsonLd(STATIC_PLANS, 'https://exemplo.com/#pricing')
    expect(offers).toHaveLength(STATIC_PLANS.length)
    offers.forEach((offer, index) => {
      expect(offer.price).toBe(Number(STATIC_PLANS[index].price).toFixed(2))
      expect(offer.priceCurrency).toBe('BRL')
    })
  })
})
