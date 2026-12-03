"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, Circle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth-context"
import { useAuthenticatedApi } from "@/hooks/use-authenticated-api"
import { useToast } from "@/hooks/use-toast"
import { apiClient, endpoints } from "@/lib/api-client"
import { syncFunnelMilestones, trackFunnelEvent, type FunnelEvent } from "@/lib/funnel-analytics"
import { ONBOARDING_STEPS, type OnboardingStatus } from "@/lib/onboarding"

/**
 * Checklist de ativação: some quando o primeiro pedido é concluído (restaurante já operando),
 * então restaurantes antigos não o veem.
 */
export function OnboardingChecklist() {
  const { user } = useAuth()
  const { data, loading, refetch } = useAuthenticatedApi<OnboardingStatus>(endpoints.onboarding.status, { ttl: 0 })
  const [publishing, setPublishing] = useState(false)
  const { toast } = useToast()

  const tenantUuid = user?.tenant?.uuid
  const slug = user?.tenant?.slug

  useEffect(() => {
    if (!data || !tenantUuid) return
    const done = ONBOARDING_STEPS.filter((s) => s.milestone && data.steps[s.key]).map((s) => s.milestone as FunnelEvent)
    syncFunnelMilestones(tenantUuid, done)
  }, [data, tenantUuid])

  if (loading && !data) return null
  if (!data || data.steps.first_order_completed) return null

  const next = ONBOARDING_STEPS.find((s) => !data.steps[s.key])
  const percent = Math.round((data.completed / data.total) * 100)

  async function publishMenu() {
    if (!tenantUuid || publishing) return
    // Abre antes do await para não ser bloqueado como pop-up.
    if (slug) window.open(`/store/${slug}`, "_blank", "noopener")
    setPublishing(true)
    try {
      await apiClient.put(endpoints.tenant.byUuid(tenantUuid), {
        settings: { onboarding: { menu_published_at: new Date().toISOString() } },
      })
      trackFunnelEvent("menu_published")
      await refetch()
    } catch {
      toast({ title: "Não foi possível marcar o cardápio como publicado", description: "Tente novamente em instantes.", variant: "destructive" })
    } finally {
      setPublishing(false)
    }
  }

  return (
    <Card aria-labelledby="onboarding-title">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle id="onboarding-title">Primeiros passos</CardTitle>
            <CardDescription>
              {data.completed} de {data.total} concluídos — falta pouco para receber pedidos.
            </CardDescription>
          </div>
          <span className="text-sm font-semibold text-primary">{percent}%</span>
        </div>
        <Progress value={percent} aria-label={`Progresso da configuração: ${percent}%`} />
      </CardHeader>
      <CardContent>
        <ol className="grid gap-2">
          {ONBOARDING_STEPS.map((step) => {
            const done = data.steps[step.key]
            const isNext = next?.key === step.key
            return (
              <li
                key={step.key}
                className={cn(
                  "flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between",
                  isNext ? "border-primary bg-primary/5" : "border-border",
                )}
              >
                <div className="flex items-start gap-3">
                  {done ? (
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                  <div>
                    <p className={cn("text-sm font-medium", done && "text-muted-foreground line-through")}>
                      {step.title}
                      <span className="sr-only">{done ? " (concluído)" : " (pendente)"}</span>
                    </p>
                    {!done && <p className="text-sm text-muted-foreground">{step.description}</p>}
                    {isNext && <p className="mt-1 text-xs font-semibold text-primary">Próximo passo recomendado</p>}
                  </div>
                </div>
                {!done &&
                  (step.key === "menu_published" ? (
                    <Button
                      size="sm"
                      variant={isNext ? "default" : "outline"}
                      onClick={publishMenu}
                      disabled={publishing}
                      className="shrink-0"
                    >
                      {publishing && <Loader2 className="mr-1 h-4 w-4 animate-spin" aria-hidden="true" />}
                      {step.cta}
                    </Button>
                  ) : (
                    <Button size="sm" variant={isNext ? "default" : "outline"} asChild className="shrink-0">
                      <Link href={step.href}>
                        {step.cta}
                        <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  ))}
              </li>
            )
          })}
        </ol>
      </CardContent>
    </Card>
  )
}
