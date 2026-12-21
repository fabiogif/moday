"use client"

import { useState } from "react"
import { Target } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { useAuthenticatedApi } from "@/hooks/use-authenticated-api"
import { endpoints } from "@/lib/api-client"
import {
  GoalsFormDialog,
  type DashboardGoalMetric,
  type DashboardGoalsPayload,
} from "./goals-form-dialog"

const GOAL_ROWS: Array<{
  key: keyof Pick<DashboardGoalsPayload, "revenue" | "orders" | "clients">
  label: string
  format: (value: number) => string
}> = [
  {
    key: "revenue",
    label: "Receita",
    format: (value) =>
      new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value),
  },
  {
    key: "orders",
    label: "Pedidos",
    format: (value) => String(value),
  },
  {
    key: "clients",
    label: "Clientes",
    format: (value) => String(value),
  },
]

function hasAnyTarget(goals: DashboardGoalsPayload | null): boolean {
  if (!goals) return false
  return goals.revenue.target != null || goals.orders.target != null || goals.clients.target != null
}

function GoalRow({
  label,
  metric,
  format,
}: {
  label: string
  metric: DashboardGoalMetric
  format: (value: number) => string
}) {
  if (metric.target == null) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{label}</span>
          <span className="text-muted-foreground">Sem meta</span>
        </div>
        <Progress value={0} className="h-2 opacity-40" />
      </div>
    )
  }

  const percent = metric.percent ?? 0

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">
          {format(metric.current)} / {format(metric.target)}
        </span>
      </div>
      <Progress value={Math.min(percent, 100)} className="h-2" />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{percent.toFixed(0)}%</span>
        {metric.completed && (
          <Badge variant="outline" className="text-xs font-medium">
            Concluída
          </Badge>
        )}
      </div>
    </div>
  )
}

export function GoalsCard() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const { data, loading, error, refetch } = useAuthenticatedApi<DashboardGoalsPayload>(
    endpoints.dashboard.goals,
    { ttl: 15_000 }
  )

  const defined = hasAnyTarget(data)

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">Metas</CardTitle>
            </div>
            <Button variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
              {defined ? "Editar" : "Definir metas"}
            </Button>
          </div>
          <CardDescription>
            Acompanhe receita, pedidos e clientes do mês atual.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading && !data ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-2 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-2 w-full" />
            </div>
          ) : error && !data ? (
            <EmptyState
              size="sm"
              variant="error"
              title="Não foi possível carregar as metas."
              action={{ label: "Tentar novamente", onClick: () => refetch() }}
            />
          ) : !defined ? (
            <EmptyState
              size="sm"
              title="Nenhuma meta definida neste mês."
              description="Defina suas metas de receita, pedidos e clientes."
              action={{ label: "Definir metas", onClick: () => setDialogOpen(true) }}
            />
          ) : (
            GOAL_ROWS.map((row) => (
              <GoalRow
                key={row.key}
                label={row.label}
                metric={data![row.key]}
                format={row.format}
              />
            ))
          )}
        </CardContent>
      </Card>
      <GoalsFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        goals={data}
        onSaved={() => {
          void refetch()
        }}
      />
    </>
  )
}
