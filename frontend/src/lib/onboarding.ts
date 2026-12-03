/** Tipos de estabelecimento — espelha UpdateTenantRequest::SEGMENTS no backend. */
export const RESTAURANT_SEGMENTS = [
  { value: 'restaurante', label: 'Restaurante' },
  { value: 'lanchonete', label: 'Lanchonete' },
  { value: 'pizzaria', label: 'Pizzaria' },
  { value: 'hamburgueria', label: 'Hamburgueria' },
  { value: 'bar', label: 'Bar' },
  { value: 'cafeteria', label: 'Cafeteria' },
  { value: 'delivery', label: 'Delivery / dark kitchen' },
  { value: 'outro', label: 'Outro' },
] as const

export type RestaurantSegment = (typeof RESTAURANT_SEGMENTS)[number]['value']

/** Nome gerado pelo backend quando o cadastro não informa o restaurante (TenantRegistrationService). */
export function isProvisionalRestaurantName(name?: string | null) {
  return !name || /^Restaurante de .+/.test(name)
}

export type OnboardingStepKey =
  | 'restaurant_info'
  | 'first_product'
  | 'categories'
  | 'menu_published'
  | 'sales_channels'
  | 'first_order_received'
  | 'first_order_completed'

export interface OnboardingStatus {
  steps: Record<OnboardingStepKey, boolean>
  completed: number
  total: number
}

export interface OnboardingStepDefinition {
  key: OnboardingStepKey
  title: string
  description: string
  href: string
  cta: string
  /** Evento de funil disparado (uma vez) quando o passo é concluído. */
  milestone?: 'first_product_created' | 'menu_published' | 'first_order_received' | 'first_order_completed'
}

/** Ordem = ordem recomendada; o primeiro passo pendente é a "próxima ação". */
export const ONBOARDING_STEPS: OnboardingStepDefinition[] = [
  { key: 'restaurant_info', title: 'Configure seu restaurante', description: 'Nome e tipo do estabelecimento.', href: '/onboarding/setup', cta: 'Configurar' },
  { key: 'first_product', title: 'Cadastre seu primeiro produto', description: 'Ou edite um dos exemplos com seus dados.', href: '/products', cta: 'Cadastrar produto', milestone: 'first_product_created' },
  { key: 'categories', title: 'Organize as categorias', description: 'Agrupe os produtos como no seu cardápio.', href: '/categories', cta: 'Organizar categorias' },
  { key: 'menu_published', title: 'Publique seu cardápio', description: 'Confira a loja e compartilhe o link com os clientes.', href: '', cta: 'Ver e publicar', milestone: 'menu_published' },
  { key: 'sales_channels', title: 'Configure os canais de venda', description: 'Entrega, retirada e WhatsApp.', href: '/settings/delivery', cta: 'Configurar canais' },
  { key: 'first_order_received', title: 'Receba o primeiro pedido', description: 'Lance um pedido no PDV ou pela loja.', href: '/pdv', cta: 'Abrir PDV', milestone: 'first_order_received' },
  { key: 'first_order_completed', title: 'Conclua o primeiro pedido', description: 'Avance o pedido até “Concluído”.', href: '/orders', cta: 'Ver pedidos', milestone: 'first_order_completed' },
]
