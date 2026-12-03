export type LandingFaqItem = {
  id: string
  question: string
  answer: string
}

// Curto de propósito: só objeções de compra. O schema FAQPage (landing-seo.ts) usa esta mesma lista.
export const LANDING_FAQ_ITEMS: LandingFaqItem[] = [
  {
    id: 'preco',
    question: 'Quanto custa o sistema de gestão para restaurantes?',
    answer:
      'Há plano gratuito para começar e planos pagos conforme o tamanho do negócio. Nos planos pagos você testa por 7 dias sem cartão. Os valores atualizados estão na seção de planos desta página.',
  },
  {
    id: 'teste-gratis',
    question: 'Existe teste gratuito?',
    answer:
      'Sim. Você pode usar o plano gratuito sem prazo de expiração ou testar os planos pagos por 7 dias, sem cartão de crédito. Cadastre-se e comece em minutos.',
  },
  {
    id: 'implantacao',
    question: 'Quanto tempo leva a implantação?',
    answer:
      'A maioria dos restaurantes começa no mesmo dia: cadastro, produtos e cardápio digital. Treinamento e suporte ajudam a equipe a operar o PDV e os pedidos com segurança.',
  },
  {
    id: 'mobile',
    question: 'Funciona em celular e tablet?',
    answer:
      'Sim. O sistema é em nuvem e funciona no navegador de computador, tablet e smartphone. Há também o app Alba Tec Restaurante para receber pedidos com push e gerenciar o status pelo celular.',
  },
  {
    id: 'suporte',
    question: 'O sistema oferece suporte e treinamento?',
    answer:
      'Sim. Há suporte por chat e e-mail (atendimento@albatec.com.br), documentação e materiais de treinamento para sua equipe começar a usar o sistema com segurança.',
  },
  {
    id: 'nfe',
    question: 'O Alba Tec emite NF-e / NFC-e?',
    answer:
      'Hoje o PDV e o cardápio digital já permitem coletar CPF/CNPJ do cliente para nota. A emissão automática de NFC-e/NF-e junto à SEFAZ ainda está em evolução — quando liberada no seu plano, o fluxo usa o documento já capturado no pedido. Enquanto isso, você organiza vendas e documentos no sistema e pode emitir a nota no seu emissor atual.',
  },
]
