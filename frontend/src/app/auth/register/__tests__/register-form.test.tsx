import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterForm } from '../components/register-form'
import { apiClient } from '@/lib/api-client'
import { trackFunnelEvent } from '@/lib/funnel-analytics'

const push = jest.fn()
const setUser = jest.fn()
const setToken = jest.fn()
const setTrialStatus = jest.fn()

jest.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))
jest.mock('@/contexts/auth-context', () => ({ useAuth: () => ({ setUser, setToken, setTrialStatus }) }))
jest.mock('@/lib/api-client', () => ({ apiClient: { post: jest.fn() } }))
jest.mock('@/lib/funnel-analytics', () => ({ trackFunnelEvent: jest.fn() }))
jest.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: jest.fn() }) }))
jest.mock('@/components/albatec-logo', () => ({ AlbaTecLogo: () => null }))

const success = {
  success: true,
  data: {
    token: 'tok',
    user: { id: 9, name: 'Ana', email: 'ana@x.com', tenant: { id: 3, uuid: 'u-1', name: 'Restaurante de Ana', slug: 'restaurante-de-ana' } },
    trial_status: { is_trial: true },
    email_verified: false,
    email_verification_sent: true,
  },
}

async function fill(password = 'senhaforte1') {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Seu nome'), 'Ana')
  await user.type(screen.getByLabelText('E-mail'), 'ana@x.com')
  await user.type(screen.getByLabelText('Senha'), password)
  return user
}

describe('RegisterForm (etapa 1)', () => {
  beforeEach(() => jest.clearAllMocks())

  it('pede só nome, e-mail e senha, sem confirmação de senha', () => {
    render(<RegisterForm />)
    expect(screen.getByRole('heading', { name: /comece a transformar a gestão/i })).toBeInTheDocument()
    expect(document.querySelectorAll('input[name^="password"]')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toBeInTheDocument()
    expect(screen.queryByLabelText(/cnpj|plano|confirmar/i)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'new-password')
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('autocomplete', 'email')
  })

  it('cria a conta, guarda o slug e segue para verificação com a etapa 2 como próximo destino', async () => {
    ;(apiClient.post as jest.Mock).mockResolvedValue(success)
    render(<RegisterForm preSelectedPlanId="2" />)
    const user = await fill()
    await user.click(screen.getByRole('button', { name: 'Criar minha conta' }))

    await waitFor(() => expect(push).toHaveBeenCalledWith('/auth/verify-email?next=%2Fonboarding%2Fsetup&sent=1'))
    expect(apiClient.post).toHaveBeenCalledWith('/api/register', { name: 'Ana', email: 'ana@x.com', password: 'senhaforte1', plan_id: '2' })
    expect(setUser).toHaveBeenCalledWith(expect.objectContaining({ tenant: expect.objectContaining({ slug: 'restaurante-de-ana' }) }))
    expect(trackFunnelEvent).toHaveBeenCalledWith('registration_completed')
    expect(trackFunnelEvent).toHaveBeenCalledWith('trial_started')
  })

  it('não envia duas vezes com duplo clique', async () => {
    let resolve!: (v: unknown) => void
    ;(apiClient.post as jest.Mock).mockReturnValue(new Promise((r) => { resolve = r }))
    render(<RegisterForm />)
    const user = await fill()
    const button = screen.getByRole('button', { name: 'Criar minha conta' })
    await user.dblClick(button)
    expect(apiClient.post).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: /criando sua conta/i })).toBeDisabled()
    resolve(success)
  })

  it('mostra o erro do servidor no campo e mantém os dados digitados', async () => {
    ;(apiClient.post as jest.Mock).mockRejectedValue({ message: 'Dados inválidos', errors: { email: ['Este email já está sendo usado.'] } })
    render(<RegisterForm />)
    const user = await fill()
    await user.click(screen.getByRole('button', { name: 'Criar minha conta' }))

    expect(await screen.findByText('Este email já está sendo usado.')).toBeInTheDocument()
    expect(screen.getByLabelText('Seu nome')).toHaveValue('Ana')
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@x.com')
    expect(screen.getByRole('button', { name: 'Criar minha conta' })).toBeEnabled()
  })

  it('valida a senha mínima sem chamar a API', async () => {
    render(<RegisterForm />)
    const user = await fill('curta')
    await user.click(screen.getByRole('button', { name: 'Criar minha conta' }))
    expect(await screen.findByText('A senha precisa ter pelo menos 8 caracteres')).toBeInTheDocument()
    expect(apiClient.post).not.toHaveBeenCalled()
  })
})
