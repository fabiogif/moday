/**
 * Conteúdo da página /funcionalidades: funcionalidades agrupadas pelo trabalho
 * que ajudam a fazer, descritas do ponto de vista de quem usa, com o resultado
 * esperado e o visual (animação do fluxo ou captura de tela).
 *
 * Regras: nada de métrica inventada no `benefit`; sem depoimentos (não temos
 * depoimentos de clientes para publicar); capturas só com dados fictícios.
 */
export type FeatureVisual =
  | { kind: 'animation'; id: 'menu' | 'operation' | 'pdv' | 'dashboard' | 'finance' | 'app'; label: string }
  | { kind: 'screenshot'; src: string; alt: string }

export interface ShowcaseFeature {
  id: string
  title: string
  userDescription: string
  benefit: string
  highlights: string[]
  visual?: FeatureVisual
}

export interface FeatureGroup {
  id: string
  title: string
  description: string
  features: ShowcaseFeature[]
}

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'vender',
    title: 'Vender no salão, no balcão e no delivery',
    description: 'Todos os canais chegam no mesmo lugar, do PDV ao cardápio digital.',
    features: [
      {
        id: 'pdv',
        title: 'PDV touch-first',
        userDescription:
          'Lance pedidos com toques em botões grandes ou pelo teclado: números escolhem a categoria e o Esc fecha qualquer janela.',
        benefit: 'Atendimento mais rápido no horário de pico, com menos erro de digitação.',
        highlights: ['Atalhos de teclado para categorias', 'Variações e opcionais no próprio item', 'PIX, cartão e dinheiro no fechamento'],
        visual: { kind: 'animation', id: 'pdv', label: 'Animação de um pedido montado no PDV' },
      },
      {
        id: 'cardapio',
        title: 'Cardápio digital',
        userDescription:
          'O cliente abre o cardápio no celular, escolhe tamanhos, sabores e opcionais, vê o preço atualizar e envia o pedido direto para o painel.',
        benefit: 'Pedidos chegam completos, sem ninguém anotar à mão.',
        highlights: ['Tamanhos, sabores e opcionais', 'Preço atualizado a cada escolha', 'Pedido cai direto no painel'],
        visual: { kind: 'animation', id: 'menu', label: 'Animação de um pedido feito pelo cardápio digital' },
      },
      {
        id: 'canais',
        title: 'Pedidos de todos os canais num painel',
        userDescription:
          'Balcão, mesas, delivery, cardápio digital e iFood aparecem no mesmo quadro de pedidos, cada um com seu status.',
        benefit: 'Ninguém precisa alternar entre telas para saber o que falta sair.',
        highlights: ['Integração com o iFood', 'Quadro de pedidos por status', 'Cliente avisado no WhatsApp a cada etapa'],
        visual: { kind: 'animation', id: 'operation', label: 'Animação de pedidos de vários canais chegando ao painel' },
      },
    ],
  },
  {
    id: 'operar',
    title: 'Tocar a operação do dia',
    description: 'Mesas, estoque e equipe sob controle, no computador ou no celular.',
    features: [
      {
        id: 'mesas',
        title: 'Controle de mesas',
        userDescription: 'Veja quais mesas estão livres, ocupadas ou aguardando conta e abra o pedido de cada uma com um toque.',
        benefit: 'O salão gira melhor porque todo mundo vê a mesma situação.',
        highlights: ['Status de cada mesa em tempo real', 'Pedido vinculado à mesa', 'Fechamento de conta pelo PDV'],
      },
      {
        id: 'estoque',
        title: 'Estoque com alertas',
        userDescription: 'Cadastre o estoque mínimo dos itens e receba o alerta quando algo estiver acabando.',
        benefit: 'Menos surpresa de item em falta no meio do serviço.',
        highlights: ['Estoque mínimo por item', 'Alerta de estoque baixo', 'Custo do produto no cadastro'],
      },
      {
        id: 'app',
        title: 'App para celular',
        userDescription:
          'Receba um alerta com som quando chega pedido, aceite e avance o status no celular, do mesmo jeito que no painel.',
        benefit: 'Dá para acompanhar a operação longe do computador.',
        highlights: ['Notificação com som de pedido novo', 'Aceitar, preparar, expedir e entregar', 'Horário de funcionamento editável'],
        visual: { kind: 'animation', id: 'app', label: 'Animação de um pedido aceito pelo app' },
      },
      {
        id: 'equipe',
        title: 'Equipe e permissões',
        userDescription: 'Crie perfis para caixa, garçom, cozinha e gerência e defina o que cada um pode ver e fazer.',
        benefit: 'Cada funcionário acessa só o que precisa para o seu trabalho.',
        highlights: ['Perfis personalizados', 'Permissões por funcionalidade', 'Login individual por funcionário'],
      },
    ],
  },
  {
    id: 'financas',
    title: 'Fechar as contas',
    description: 'O caixa e o financeiro alimentados pelas próprias vendas.',
    features: [
      {
        id: 'financeiro',
        title: 'Financeiro integrado',
        userDescription:
          'Acompanhe contas a pagar e a receber, despesas e fluxo de caixa projetado num painel ligado ao PDV.',
        benefit: 'Você vê o que vai faltar antes de virar problema.',
        highlights: ['Contas a pagar e a receber', 'Despesas por categoria', 'Fluxo de caixa projetado'],
        visual: { kind: 'animation', id: 'finance', label: 'Animação do painel financeiro com entradas e saídas' },
      },
      {
        id: 'relatorios',
        title: 'Relatórios',
        userDescription: 'Consulte o desempenho por produto, canal e operador e veja o que mais vende em cada período.',
        benefit: 'Cardápio e compras decididos com números.',
        highlights: ['Vendas por produto e por canal', 'Desempenho por operador', 'Painel com indicadores do dia'],
        visual: { kind: 'animation', id: 'dashboard', label: 'Animação do painel com indicadores de vendas' },
      },
    ],
  },
  {
    id: 'fidelizar',
    title: 'Fazer o cliente voltar',
    description: 'Recompensas, avaliações e eventos para trazer o cliente de novo.',
    features: [
      {
        id: 'fidelidade',
        title: 'Programa de fidelidade',
        userDescription: 'Defina quantos pontos cada compra vale e quais recompensas e cupons o cliente pode trocar.',
        benefit: 'Um motivo a mais para o cliente escolher você na próxima vez.',
        highlights: ['Pontos por compra', 'Recompensas e cupons', 'Histórico de cada cliente'],
      },
      {
        id: 'avaliacoes',
        title: 'Avaliações moderadas',
        userDescription: 'Receba avaliações dos clientes, aprove as que vão ao ar e destaque as melhores no cardápio.',
        benefit: 'Quem visita o cardápio vê a opinião de quem já comprou.',
        highlights: ['Aprovação antes de publicar', 'Destaque no cardápio digital', 'Notas acompanhadas no painel'],
      },
      {
        id: 'eventos',
        title: 'Eventos',
        userDescription: 'Planeje happy hours e noites especiais num calendário integrado ao sistema.',
        benefit: 'Promoções organizadas com antecedência, sem depender de anotações.',
        highlights: ['Calendário de eventos', 'Happy hour e datas especiais'],
      },
    ],
  },
]
