import Link from "next/link"
import { AlbaTecLogo, LANDING_FOOTER_BRAND_ICON_SIZE } from '@/components/albatec-logo'
import { SITE_CONTACT } from '@/lib/site-config'

const footerLinks = [
  { name: 'Funcionalidades', href: '/funcionalidades' },
  { name: 'Planos', href: '/#pricing' },
  { name: 'Segurança', href: '/#seguranca' },
  { name: 'Perguntas frequentes', href: '/#faq' },
  { name: 'Contato', href: '/#contact' },
  { name: 'Blog', href: '/blog' },
  { name: 'Sobre', href: '/sobre' },
  { name: 'Privacidade', href: '/privacidade' },
  { name: 'Termos', href: '/termos' },
]

export function LandingFooter() {
  return (
    <footer className="border-t border-hairline bg-snow pb-24 md:pb-0" role="contentinfo">
      <div className="container mx-auto flex flex-col items-center gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <AlbaTecLogo
            variant="icon"
            width={LANDING_FOOTER_BRAND_ICON_SIZE}
            height={LANDING_FOOTER_BRAND_ICON_SIZE}
            className="shrink-0"
          />
          <div className="text-sm text-navy-muted">
            <p>© {new Date().getFullYear()} Alba Tec. Todos os direitos reservados.</p>
            {SITE_CONTACT.cnpj ? <p className="text-xs">CNPJ: {SITE_CONTACT.cnpj}</p> : null}
          </div>
        </div>

        <nav aria-label="Rodapé">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            {footerLinks.map((link) => (
              <li key={link.name}>
                <Link href={link.href} className="text-navy-muted hover:text-navy transition-colors">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
