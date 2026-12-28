export type LandingFaqItem = {
  id: string
  question: string
  answer: string
}

// Curto de propósito: o que é, para quem serve e objeções de compra. O schema FAQPage (landing-seo.ts) usa esta mesma lista.
export const LANDING_FAQ_ITEMS: LandingFaqItem[] = [
  {
    id: 'o-que-e',
    question: 'O que é o Alba Tec?',
    answer:
      'O Alba Tec é um sistema de gestão para restaurantes em nuvem. Ele reúne PDV, cardápio digital com QR Code, controle de mesas, estoque, financeiro e relatórios em um só lugar, com acesso pelo navegador e por um app para celular.',
  },
  {
    id: 'para-quem',
    question: 'Para quais tipos de negócio o sistema serve?',
    answer:
      'Para restaurantes, lanchonetes, pizzarias, hamburguerias, bares, cafeterias e operações só de delivery (dark kitchen). O mesmo sistema atende salão, balcão e entrega.',
  },
  {
    id: 'ifood-whatsapp',
    question: 'O sistema integra com iFood e WhatsApp?',
    answer:
      'Sim. Pedidos do iFood aparecem no mesmo quadro dos pedidos de balcão, mesa e cardápio digital. O link do cardápio pode ser enviado pelo WhatsApp, e o cliente é avisado por lá a cada etapa do pedido. Os recursos incluídos em cada plano estão na seção de planos.',
  },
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
