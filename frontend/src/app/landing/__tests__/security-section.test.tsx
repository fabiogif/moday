import { render, screen } from '@testing-library/react'
import { SecuritySection } from '../components/security-section'

describe('SecuritySection', () => {
  it('explica criptografia, local dos dados, acesso e canal de vulnerabilidade', () => {
    render(<SecuritySection />)

    expect(screen.getByRole('region', { name: /como protegemos os dados/i })).toHaveAttribute('id', 'seguranca')
    expect(screen.getByRole('heading', { name: 'Criptografia' })).toBeInTheDocument()
    expect(screen.getByText(/TLS 1\.2 ou 1\.3/)).toBeInTheDocument()
    expect(screen.getByText(/AES-256/)).toBeInTheDocument()
    expect(screen.getByText(/região de São Paulo/)).toBeInTheDocument()
    expect(screen.getByText(/só a equipe técnica acessa/i)).toBeInTheDocument()
    expect(screen.getByText(/contato@albatec\.com\.br/)).toBeInTheDocument()
  })

  it('não exibe selos de certificação, pentest ou histórico de incidentes', () => {
    render(<SecuritySection />)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByText(/ISO|SOC ?2|pentest|teste de intrusão|incidente/i)).not.toBeInTheDocument()
  })
})
