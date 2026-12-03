import { render, screen } from '@testing-library/react'
import { GuaranteeSection } from '../components/guarantee-section'

describe('GuaranteeSection', () => {
  it('deve renderizar apenas garantias que o produto já oferece', () => {
    render(<GuaranteeSection />)

    expect(screen.getByRole('heading', { name: /Risco zero/i })).toBeInTheDocument()
    expect(screen.getByText(/7 dias grátis, sem cartão/i)).toBeInTheDocument()
    expect(screen.getByText(/Cancele quando quiser/i)).toBeInTheDocument()
    expect(screen.getByText(/Plano Grátis para sempre/i)).toBeInTheDocument()
    expect(screen.getByText(/LGPD/i)).toBeInTheDocument()
    expect(screen.queryByText(/reembolso/i)).not.toBeInTheDocument()
  })
})
