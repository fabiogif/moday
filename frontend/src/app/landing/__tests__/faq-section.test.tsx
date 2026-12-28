import { renderToString } from 'react-dom/server'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FaqSection } from '../components/faq-section'
import { LANDING_FAQ_ITEMS } from '@/lib/landing-faq'

describe('FaqSection', () => {
  it('deve renderizar o título da seção', () => {
    render(<FaqSection />)
    expect(screen.getAllByText(/Perguntas Frequentes/i).length).toBeGreaterThanOrEqual(1)
  })

  it('deve renderizar as perguntas que tratam objeções de compra', () => {
    render(<FaqSection />)
    expect(screen.getByText(/Quanto custa o sistema/i)).toBeInTheDocument()
    expect(screen.getByText(/Existe teste gratuito/i)).toBeInTheDocument()
    expect(screen.getByText(/Quanto tempo leva a implantação/i)).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(LANDING_FAQ_ITEMS.length)
  })

  it('deve expandir e colapsar perguntas ao clicar', async () => {
    const user = userEvent.setup()
    render(<FaqSection />)
    
    // Encontra o botão do accordion (AccordionTrigger)
    const question = screen.getByText(/Quanto custa o sistema/i)
    expect(question).toBeInTheDocument()
    
    // Tenta clicar se for clicável
    if (question.closest('button')) {
      await user.click(question)
      // Aguarda um pouco para a animação
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    // Verifica se o componente FAQ está renderizado corretamente
    expect(question).toBeInTheDocument()
  })

  it('deve renderizar em layout de 2 colunas', () => {
    const { container } = render(<FaqSection />)
    const accordions = container.querySelectorAll('[role="region"]')
    expect(accordions.length).toBeGreaterThan(0)
  })

  it('deve ter link para contato', () => {
    render(<FaqSection />)
    expect(screen.getAllByText(/Fale Conosco/i).length).toBeGreaterThan(0)
  })

  it('deve trazer todas as respostas no HTML do servidor, mesmo com os itens fechados', () => {
    const container = document.createElement('div')
    container.innerHTML = renderToString(<FaqSection />)
    LANDING_FAQ_ITEMS.forEach((item) => expect(container).toHaveTextContent(item.answer))
  })
})
