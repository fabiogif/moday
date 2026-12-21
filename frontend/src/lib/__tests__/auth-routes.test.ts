import type { NextRequest } from 'next/server'
import { getLoginRedirectUrl, isPublicRoute } from '../auth-routes'
import { middleware } from '../../middleware'

// O jsdom não tem Request/Response; o middleware só precisa saber se seguiu ou redirecionou.
jest.mock('next/server', () => ({
  NextResponse: {
    next: () => ({ redirectedTo: null }),
    redirect: (url: URL) => ({ redirectedTo: String(url) }),
  },
}))

function visit(path: string, token?: string) {
  const url = new URL(path, 'https://rest.albatec.com.br')
  const request = {
    url: url.toString(),
    nextUrl: url,
    cookies: { get: (name: string) => (name === 'auth-token' && token ? { value: token } : undefined) },
  } as unknown as NextRequest
  return middleware(request) as unknown as { redirectedTo: string | null }
}

describe('isPublicRoute', () => {
  it.each([
    '/', '/sobre', '/blog', '/blog/como-montar-cardapio', '/privacidade', '/termos',
    '/funcionalidades', '/sitemap.xml', '/robots.txt', '/demo/menu',
  ])('deixa %s aberto sem login', (path) => {
    expect(isPublicRoute(path)).toBe(true)
  })

  it.each(['/dashboard', '/pdv', '/orders', '/blogueiro', '/sobrenome', '/sitemap.xml.bak'])('exige login em %s', (path) => {
    expect(isPublicRoute(path)).toBe(false)
  })

  it('não usa página pública como destino depois do login', () => {
    expect(getLoginRedirectUrl('/blog')).toBe('/auth/login')
    expect(getLoginRedirectUrl('/pdv')).toBe('/auth/login?redirect=%2Fpdv')
  })
})

describe('middleware sem login', () => {
  it.each(['/sobre', '/blog', '/blog/um-post', '/privacidade', '/termos', '/sitemap.xml', '/robots.txt'])(
    'não redireciona %s para o login',
    (path) => {
      expect(visit(path).redirectedTo).toBeNull()
    }
  )

  it('continua mandando o painel para o login', () => {
    expect(visit('/dashboard').redirectedTo).toBe('https://rest.albatec.com.br/auth/login?redirect=%2Fdashboard')
  })

  it('deixa o painel abrir com login', () => {
    expect(visit('/dashboard', 'token').redirectedTo).toBeNull()
  })
})
