import { syncFunnelMilestones } from '@/lib/funnel-analytics'

describe('syncFunnelMilestones', () => {
  const gtag = jest.fn()
  beforeEach(() => {
    localStorage.clear()
    gtag.mockClear()
    ;(window as unknown as { gtag: typeof gtag }).gtag = gtag
  })

  it('não dispara o que já estava feito na primeira leitura e dispara só conclusões novas, uma vez', () => {
    syncFunnelMilestones('t1', ['first_order_received'])
    expect(gtag).not.toHaveBeenCalled()

    syncFunnelMilestones('t1', ['first_order_received', 'first_product_created'])
    syncFunnelMilestones('t1', ['first_order_received', 'first_product_created'])
    expect(gtag).toHaveBeenCalledTimes(1)
    expect(gtag).toHaveBeenCalledWith('event', 'first_product_created', expect.objectContaining({ tenant: 't1' }))
  })
})
