import { render, screen } from "@testing-library/react"
import { GoalsCard } from "../goals-card"
import { useAuthenticatedApi } from "@/hooks/use-authenticated-api"

jest.mock("@/hooks/use-authenticated-api", () => ({
  useAuthenticatedApi: jest.fn(),
  useMutationWithValidation: () => ({ mutate: jest.fn(), loading: false, error: null }),
  invalidateCache: jest.fn(),
}))

jest.mock("@/lib/api-client", () => ({
  endpoints: { dashboard: { goals: "/api/dashboard/goals" } },
}))

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}))

const mockUseAuthenticatedApi = useAuthenticatedApi as jest.Mock

function mockGoals(data: unknown, extras: Record<string, unknown> = {}) {
  mockUseAuthenticatedApi.mockReturnValue({
    data,
    loading: false,
    error: null,
    refetch: jest.fn(),
    ...extras,
  })
}

describe("GoalsCard", () => {
  it("convida a definir metas quando o mês ainda não tem alvo", () => {
    mockGoals({
      period_start: "2026-12-01",
      period_end: "2026-12-31",
      revenue: { target: null, current: 150, percent: null, completed: false },
      orders: { target: null, current: 2, percent: null, completed: false },
      clients: { target: null, current: 1, percent: null, completed: false },
    })

    render(<GoalsCard />)

    expect(screen.getByText("Nenhuma meta definida neste mês.")).toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: "Definir metas" }).length).toBeGreaterThan(0)
  })

  it("mostra progresso real quando as metas do mês existem", () => {
    mockGoals({
      period_start: "2026-12-01",
      period_end: "2026-12-31",
      revenue: { target: 300, current: 150, percent: 50, completed: false },
      orders: { target: 4, current: 2, percent: 50, completed: false },
      clients: { target: 2, current: 2, percent: 100, completed: true },
    })

    render(<GoalsCard />)

    expect(screen.getByText("Receita")).toBeInTheDocument()
    expect(screen.getByText("Pedidos")).toBeInTheDocument()
    expect(screen.getByText("Clientes")).toBeInTheDocument()
    expect(screen.getByText("Concluída")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument()
  })
})
