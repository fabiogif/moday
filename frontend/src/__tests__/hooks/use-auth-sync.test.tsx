import { renderHook } from '@testing-library/react'
import { useAuthSync } from '@/hooks/use-auth-sync'
import { apiClient } from '@/lib/api-client'

let mockAuth = { token: null as string | null, isAuthenticated: false, isLoading: true, user: null }

jest.mock('@/contexts/auth-context', () => ({ useAuth: () => mockAuth }))
jest.mock('@/lib/api-client', () => ({
  apiClient: { setToken: jest.fn(), clearToken: jest.fn(), reloadToken: jest.fn() },
}))

describe('useAuthSync', () => {
  beforeEach(() => jest.clearAllMocks())

  it('não apaga a sessão salva enquanto o AuthProvider ainda está hidratando (recarga de página)', () => {
    mockAuth = { token: null, isAuthenticated: false, isLoading: true, user: null }
    renderHook(() => useAuthSync())
    expect(apiClient.clearToken).not.toHaveBeenCalled()
  })

  it('sincroniza o token depois da hidratação', () => {
    mockAuth = { token: 'tok', isAuthenticated: true, isLoading: false, user: null }
    renderHook(() => useAuthSync())
    expect(apiClient.setToken).toHaveBeenCalledWith('tok')
  })

  it('limpa quando a hidratação termina sem sessão', () => {
    mockAuth = { token: null, isAuthenticated: false, isLoading: false, user: null }
    renderHook(() => useAuthSync())
    expect(apiClient.clearToken).toHaveBeenCalled()
  })
})
