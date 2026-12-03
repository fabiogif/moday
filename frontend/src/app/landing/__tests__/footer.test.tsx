import { render, screen } from '@testing-library/react'
import { LandingFooter } from '../components/footer'

describe('LandingFooter', () => {
  it('deve renderizar a marca e o copyright', () => {
    render(<LandingFooter />)
    expect(screen.getByText(/Alba Tec\. Todos os direitos reservados/i)).toBeInTheDocument()
  })

  it('deve renderizar links essenciais', () => {
    render(<LandingFooter />)
    expect(screen.getByRole('link', { name: /Planos/i })).toHaveAttribute('href', '/#pricing')
    expect(screen.getByRole('link', { name: /Perguntas frequentes/i })).toHaveAttribute('href', '/#faq')
    expect(screen.getByRole('link', { name: /Privacidade/i })).toHaveAttribute('href', '/privacidade')
    expect(screen.getByRole('link', { name: /Termos/i })).toHaveAttribute('href', '/termos')
  })

  it('não deve ter formulário de newsletter (sem distratores)', () => {
    render(<LandingFooter />)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})
