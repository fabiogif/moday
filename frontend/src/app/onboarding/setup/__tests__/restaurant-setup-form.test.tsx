import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RestaurantSetupForm } from '../components/restaurant-setup-form'
import { apiClient } from '@/lib/api-client'
import { trackFunnelEvent } from '@/lib/funnel-analytics'

const push = jest.fn()
const replace = jest.fn()
const setUser = jest.fn()
const baseUser = { id: '1', name: 'Ana', email: 'a@x.com', email_verified: true, tenant: { uuid: 'u-1', name: 'Restaurante de Ana', slug: 'restaurante-de-ana' } }
let mockUser: typeof baseUser = baseUser

jest.mock('next/navigation', () => ({ useRouter: () => ({ push, replace }) }))
jest.mock('@/contexts/auth-context', () => ({ useAuth: () => ({ user: mockUser, setUser, isLoading: false }) }))
jest.mock('@/lib/api-client', () => ({
  apiClient: { put: jest.fn() },
  endpoints: { tenant: { byUuid: (u: string) => `/api/tenant/${u}` } },
}))
jest.mock('@/lib/funnel-analytics', () => ({ trackFunnelEvent: jest.fn() }))
jest.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: jest.fn() }) }))
jest.mock('@/components/albatec-logo', () => ({ AlbaTecLogo: () => null }))

describe('RestaurantSetupForm (etapa 2)', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUser = baseUser
  })

  it('não sugere o nome provisório e não pede CNPJ', () => {
    render(<RestaurantSetupForm />)
    expect(screen.getByLabelText('Nome do restaurante')).toHaveValue('')
    expect(screen.queryByLabelText(/cnpj/i)).not.toBeInTheDocument()
  })

  it('salva nome e tipo, atualiza a sessão com o novo slug e vai ao painel', async () => {
    ;(apiClient.put as jest.Mock).mockResolvedValue({ success: true, data: { uuid: 'u-1', name: 'Pizzaria da Ana', slug: 'pizzaria-da-ana', segment: 'pizzaria' } })
    const user = userEvent.setup()
    render(<RestaurantSetupForm />)
    await user.type(screen.getByLabelText('Nome do restaurante'), 'Pizzaria da Ana')
    await user.click(screen.getByRole('radio', { name: 'Pizzaria' }))
    await user.click(screen.getByRole('button', { name: 'Ir para o meu painel' }))

    await waitFor(() => expect(push).toHaveBeenCalledWith('/dashboard'))
    expect(apiClient.put).toHaveBeenCalledWith('/api/tenant/u-1', { name: 'Pizzaria da Ana', segment: 'pizzaria' })
    expect(setUser).toHaveBeenCalledWith(expect.objectContaining({ tenant: expect.objectContaining({ slug: 'pizzaria-da-ana' }) }))
    expect(trackFunnelEvent).toHaveBeenCalledWith('restaurant_setup_completed', { segment: 'pizzaria' })
  })

  it('exige o tipo de estabelecimento', async () => {
    const user = userEvent.setup()
    render(<RestaurantSetupForm />)
    await user.type(screen.getByLabelText('Nome do restaurante'), 'Cantina')
    await user.click(screen.getByRole('button', { name: 'Ir para o meu painel' }))
    expect(await screen.findByText('Escolha o tipo do estabelecimento')).toBeInTheDocument()
    expect(apiClient.put).not.toHaveBeenCalled()
  })

  it('mostra nome duplicado vindo do servidor no campo', async () => {
    ;(apiClient.put as jest.Mock).mockRejectedValue({ errors: { name: ['The name has already been taken.'] } })
    const user = userEvent.setup()
    render(<RestaurantSetupForm />)
    await user.type(screen.getByLabelText('Nome do restaurante'), 'Nome Ocupado')
    await user.click(screen.getByRole('radio', { name: 'Bar' }))
    await user.click(screen.getByRole('button', { name: 'Ir para o meu painel' }))
    expect(await screen.findByText('The name has already been taken.')).toBeInTheDocument()
  })

  it('manda para a verificação se o e-mail ainda não foi confirmado', () => {
    mockUser = { ...baseUser, email_verified: false }
    render(<RestaurantSetupForm />)
    expect(replace).toHaveBeenCalledWith('/auth/verify-email?next=/onboarding/setup')
  })
})
