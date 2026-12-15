import { render, screen } from '@testing-library/react'
import { OnboardingChecklist } from '../onboarding-checklist'
import { useAuthenticatedApi } from '@/hooks/use-authenticated-api'

jest.mock('@/contexts/auth-context', () => ({ useAuth: () => ({ user: { tenant: { uuid: 'u-1', slug: 'loja' } } }) }))
jest.mock('@/hooks/use-authenticated-api', () => ({ useAuthenticatedApi: jest.fn() }))
jest.mock('@/lib/api-client', () => ({ apiClient: { put: jest.fn() }, endpoints: { onboarding: { status: '/s' }, tenant: { byUuid: () => '/t' } } }))
jest.mock('@/lib/funnel-analytics', () => ({ syncFunnelMilestones: jest.fn(), trackFunnelEvent: jest.fn() }))

const steps = (overrides = {}) => ({
  restaurant_info: true, first_product: false, categories: false, menu_published: false,
  sales_channels: false, first_order_received: false, first_order_completed: false, ...overrides,
})

function mockStatus(data: unknown) {
  ;(useAuthenticatedApi as jest.Mock).mockReturnValue({ data, loading: false, refetch: jest.fn() })
}

describe('OnboardingChecklist', () => {
  it('mostra progresso e destaca o primeiro passo pendente como próxima ação', () => {
    mockStatus({ steps: steps(), completed: 1, total: 7 })
    render(<OnboardingChecklist />)
    expect(screen.getByText(/1 de 7 concluídos/)).toBeInTheDocument()
    const next = screen.getByText('Próximo passo recomendado').closest('li')!
    expect(next).toHaveTextContent('Cadastre seu primeiro produto')
    expect(screen.getByRole('link', { name: /cadastrar produto/i })).toHaveAttribute('href', '/products')
  })

  it('some quando o primeiro pedido foi concluído', () => {
    mockStatus({ steps: steps({ first_order_completed: true }), completed: 2, total: 7 })
    const { container } = render(<OnboardingChecklist />)
    expect(container).toBeEmptyDOMElement()
  })
})
