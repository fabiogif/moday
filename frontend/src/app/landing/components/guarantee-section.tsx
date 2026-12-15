import { CreditCard, LogOut, Gift, ShieldCheck } from 'lucide-react'
import { TRIAL_DAYS } from '@/lib/subscription'

// Só o que já vale hoje (sem cartão, cancelamento, plano Grátis, LGPD).
// Não prometer reembolso aqui sem a política correspondente nos Termos de Uso.
const guarantees = [
  { icon: CreditCard, title: `${TRIAL_DAYS} dias grátis, sem cartão`, description: 'Teste os planos pagos sem informar cartão de crédito.' },
  { icon: LogOut, title: 'Cancele quando quiser', description: 'Avalie com sua equipe antes de decidir.' },
  { icon: Gift, title: 'Plano Grátis para sempre', description: 'Prefere ir com calma? Comece no plano Grátis, sem prazo.' },
  { icon: ShieldCheck, title: 'Seus dados protegidos', description: 'Conexão segura (SSL) e tratamento de dados conforme a LGPD.' },
]

export function GuaranteeSection() {
  return (
    <section id="garantia" aria-labelledby="guarantee-heading" className="py-14 sm:py-16 bg-white border-y border-hairline">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="guarantee-heading" className="text-center text-2xl sm:text-3xl font-bold tracking-tight text-navy mb-8">
          Risco zero para começar
        </h2>
        <ul className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {guarantees.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
              <div>
                <p className="font-semibold text-navy">{title}</p>
                <p className="text-sm text-navy-muted leading-relaxed">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
