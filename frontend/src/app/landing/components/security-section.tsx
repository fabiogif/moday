import { Lock, MapPin, UserCheck, ShieldAlert } from 'lucide-react'
import { COMPANY_EMAILS } from '@/lib/company-emails'

// Só afirmações verificadas em 18/12/2026: HTTPS com TLS 1.2/1.3 (TLS 1.1 recusado),
// Oracle Cloud sa-saopaulo-1 com volumes AES-256, senhas em bcrypt, cartão tokenizado
// pelo Mercado Pago. Não exibir selo de certificação, pentest ou incidentes sem ter.
export const SECURITY_ITEMS = [
  {
    icon: Lock,
    title: 'Criptografia',
    description:
      'Em trânsito: o painel, o cardápio digital e o app só conversam com o servidor por HTTPS (TLS 1.2 ou 1.3); versões antigas do protocolo são recusadas. Em repouso: o banco de dados e os arquivos ficam em discos criptografados com AES-256. Senhas são guardadas apenas como hash (bcrypt) — ninguém consegue lê-las, nem nossa equipe.',
  },
  {
    icon: MapPin,
    title: 'Onde ficam seus dados',
    description:
      'Na Oracle Cloud, região de São Paulo, no Brasil, de acordo com a LGPD. Hoje essa é a única região disponível. Pagamentos com cartão são processados pelo Mercado Pago, e os dados do cartão não passam pelos nossos servidores.',
  },
  {
    icon: UserCheck,
    title: 'Quem acessa',
    description:
      'Na Alba Tec, só a equipe técnica acessa dados de clientes, e apenas para suporte ou manutenção que você solicitar, sempre com login individual. No seu restaurante, cada funcionário vê somente o que o perfil de permissões dele libera.',
  },
  {
    icon: ShieldAlert,
    title: 'Encontrou uma falha?',
    description: `Escreva para ${COMPANY_EMAILS.contact} com o assunto "Segurança", descrevendo como reproduzir o problema. Pedimos que não divulgue a falha publicamente até termos corrigido; mantemos você informado sobre a correção.`,
  },
] as const

export function SecuritySection() {
  return (
    <section id="seguranca" aria-labelledby="security-heading" className="py-16 sm:py-20 bg-white border-y border-hairline">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <h2 id="security-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-navy mb-3">
            Como protegemos os dados do seu restaurante
          </h2>
          <p className="text-navy-muted leading-relaxed">
            Pedidos, clientes e caixa são o coração da sua operação. Veja, sem jargão, como esses dados são guardados e quem pode vê-los.
          </p>
        </div>
        <ul className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2">
          {SECURITY_ITEMS.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex gap-3 rounded-xl border border-hairline p-5">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
              <div>
                <h3 className="font-semibold text-navy mb-1">{title}</h3>
                <p className="text-sm text-navy-muted leading-relaxed">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
