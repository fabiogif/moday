import { render, screen } from '@testing-library/react'
import { CTASection } from '../components/cta-section'
import { TRIAL_MICRO_COPY } from '@/lib/landing-copy'
import { SITE_CONTACT } from '@/lib/site-config'

jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>
  }
})

describe('CTASection', () => {
  it('deve renderizar o título com urgência honesta', () => {
    render(<CTASection />)
    expect(screen.getByRole('heading', { name: /próximo pico/i })).toBeInTheDocument()
    expect(screen.getByText(TRIAL_MICRO_COPY)).toBeInTheDocument()
  })

  it('deve levar ao cadastro', () => {
    render(<CTASection />)
    expect(screen.getByRole('link', { name: /Teste grátis por 7 dias/i })).toHaveAttribute('href', '/auth/register')
  })

  it('deve oferecer contato sem formulário (WhatsApp e e-mail)', () => {
    render(<CTASection />)
    expect(screen.getByRole('link', { name: /Falar no WhatsApp/i })).toHaveAttribute('href', SITE_CONTACT.whatsappUrl)
    expect(screen.getByRole('link', { name: SITE_CONTACT.email })).toHaveAttribute('href', `mailto:${SITE_CONTACT.email}`)
    expect(document.getElementById('contact')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})
