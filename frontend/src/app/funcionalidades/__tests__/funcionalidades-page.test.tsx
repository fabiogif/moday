import fs from 'fs'
import path from 'path'
import { render, screen, within } from '@testing-library/react'
import FuncionalidadesPage from '../page'
import { FEATURE_GROUPS } from '@/lib/feature-showcase'

jest.mock('@/components/albatec-logo', () => ({ AlbaTecLogo: () => null }))
jest.mock('../feature-visual', () => ({
  FeatureVisual: ({ visual }: { visual: { kind: string; id?: string; src?: string } }) => (
    <div data-testid="feature-visual" data-kind={visual.kind} data-id={visual.id ?? visual.src} />
  ),
}))

const features = FEATURE_GROUPS.flatMap((g) => g.features)
const publicDir = path.join(__dirname, '../../../../public')

describe('conteúdo de /funcionalidades', () => {
  it('tem descrição, resultado e destaques em toda funcionalidade', () => {
    for (const f of features) {
      expect(f.userDescription).toBeTruthy()
      expect(f.benefit).toBeTruthy()
      expect(f.highlights.length).toBeGreaterThan(0)
    }
  })

  it('não repete funcionalidade entre grupos', () => {
    const ids = features.map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('aponta só para capturas que existem em public/', () => {
    for (const f of features) {
      if (f.visual?.kind === 'screenshot') {
        expect(fs.existsSync(path.join(publicDir, f.visual.src))).toBe(true)
      }
    }
  })

  it('não publica números de resultado sem fonte', () => {
    for (const f of features) {
      expect(f.benefit).not.toMatch(/\d+\s?%/)
    }
  })
})

describe('FuncionalidadesPage', () => {
  it('mostra cada grupo com as suas funcionalidades', () => {
    render(<FuncionalidadesPage />)
    for (const group of FEATURE_GROUPS) {
      const section = screen.getByRole('region', { name: group.title })
      for (const f of group.features) {
        expect(within(section).getByRole('heading', { name: f.title })).toBeInTheDocument()
      }
    }
  })

  it('mostra um visual para cada funcionalidade que tem um', () => {
    render(<FuncionalidadesPage />)
    expect(screen.getAllByTestId('feature-visual')).toHaveLength(features.filter((f) => f.visual).length)
  })

  it('tem chamada para o teste grátis no meio e no fim da página', () => {
    render(<FuncionalidadesPage />)
    const trialLinks = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === '/auth/register')
    expect(trialLinks.length).toBeGreaterThanOrEqual(4)
    expect(screen.getByRole('complementary', { name: 'Teste grátis' })).toBeInTheDocument()
  })

  it('não mostra depoimentos', () => {
    const { container } = render(<FuncionalidadesPage />)
    expect(container.querySelector('blockquote')).toBeNull()
  })
})

describe('acesso a /funcionalidades', () => {
  it('é rota pública, sem exigir login', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { isPublicRoute } = require('@/lib/auth-routes')
    expect(isPublicRoute('/funcionalidades')).toBe(true)
    expect(isPublicRoute('/funcionalidades-falsa')).toBe(false)
  })
})
