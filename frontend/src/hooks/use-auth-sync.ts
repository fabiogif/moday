/**
 * Hook para sincronizar autenticação entre AuthContext e ApiClient
 */

import { useEffect } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { apiClient } from '@/lib/api-client'

export function useAuthSync() {
  const { token, isAuthenticated, isLoading, user } = useAuth()

  useEffect(() => {
    // Efeitos do layout rodam antes da hidratação do AuthProvider (pai). Sem esta espera,
    // o primeiro render (isAuthenticated=false) apagava a sessão salva a cada recarga de página.
    if (isLoading) return

    if (isAuthenticated && token) {
      apiClient.setToken(token)
    } else {
      apiClient.clearToken()
    }
  }, [isAuthenticated, isLoading, token])

  // Forçar recarga do token a cada mudança
  useEffect(() => {
    apiClient.reloadToken()
  }, [])

  return { isAuthenticated, user, token }
}
