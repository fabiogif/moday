import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { HeroSection } from '../components/hero-section'
import { TRIAL_CTA_LABEL, TRIAL_MICRO_COPY } from '@/lib/landing-copy'
import { LANDING_HEADLINE_VARIANTS } from '@/lib/landing-variants'

jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>
  }
})

jest.mock('next/image', () => {
  return ({ src, alt }: { src: string; alt: string }) => {
    return <img src={src} alt={alt} />
  }
})

describe('HeroSection', () => {
  it('deve renderizar o título principal com proposta de valor', () => {
    render(<HeroSection />)
    expect(
      screen.getByText(/Pare de perder pedidos e dinheiro no seu restaurante/i)
    ).toBeInTheDocument()
  })

  it('deve renderizar informação do teste de 7 dias', () => {
    render(<HeroSection />)
    expect(screen.getByRole('link', { name: new RegExp(TRIAL_CTA_LABEL, 'i') })).toBeInTheDocument()
    expect(screen.getByText(TRIAL_MICRO_COPY)).toBeInTheDocument()
  })

  it('deve renderizar micro-copy de cadastro', () => {
    render(<HeroSection />)
    expect(screen.getByText(/Comece hoje/i)).toBeInTheDocument()
  })

  it('deve ter link de cadastro com teste grátis', () => {
    render(<HeroSection />)
    const registerLink = screen.getByRole('link', { name: new RegExp(TRIAL_CTA_LABEL, 'i') })
    expect(registerLink).toHaveAttribute('href', '/auth/register')
  })

  it('deve exibir animação do produto com pedidos em tempo real', () => {
    render(<HeroSection />)
    expect(screen.getByText('Pedidos em tempo real')).toBeInTheDocument()
    expect(screen.getByText('Saldo do mês')).toBeInTheDocument()
    expect(screen.getByText('#2848 confirmado')).toBeInTheDocument()
  })

  it('deve trazer o h1 no HTML do servidor, para buscadores que não executam JavaScript', () => {
    const html = renderToString(<HeroSection />)
    expect(html).toMatch(/<h1[^>]*>[\s\S]*Sistema de gestão para restaurantes[\s\S]*<\/h1>/)
  })

  it('deve aplicar a variante da URL depois da montagem', () => {
    window.history.replaceState(null, '', '/?v=b')
    render(<HeroSection />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(LANDING_HEADLINE_VARIANTS.b.title)
    window.history.replaceState(null, '', '/')
    document.cookie = 'landing_variant=; path=/; max-age=0'
  })
})
