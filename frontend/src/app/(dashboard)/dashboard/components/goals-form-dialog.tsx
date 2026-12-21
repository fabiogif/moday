"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { invalidateCache, useMutationWithValidation } from "@/hooks/use-authenticated-api"
import { endpoints } from "@/lib/api-client"
import { toast } from "sonner"

const optionalPositive = z
  .string()
  .trim()
  .refine((value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) > 0), {
    message: "Informe um valor maior que zero ou deixe em branco.",
  })

const optionalPositiveInt = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || (/^\d+$/.test(value) && Number(value) >= 1),
    { message: "Informe um número inteiro maior que zero ou deixe em branco." }
  )

const goalsFormSchema = z.object({
  revenue_target: optionalPositive,
  orders_target: optionalPositiveInt,
  clients_target: optionalPositiveInt,
})

export type GoalsFormValues = z.infer<typeof goalsFormSchema>

export interface DashboardGoalMetric {
  target: number | null
  current: number
  percent: number | null
  completed: boolean
}

export interface DashboardGoalsPayload {
  period_start: string
  period_end: string
  revenue: DashboardGoalMetric
  orders: DashboardGoalMetric
  clients: DashboardGoalMetric
}

interface GoalsFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goals: DashboardGoalsPayload | null
  onSaved: () => void
}

function toInputValue(value: number | null | undefined): string {
  return value == null ? "" : String(value)
}

function toNullableNumber(value: string): number | null {
  return value.trim() === "" ? null : Number(value)
}

export function GoalsFormDialog({ open, onOpenChange, goals, onSaved }: GoalsFormDialogProps) {
  const form = useForm<GoalsFormValues>({
    resolver: zodResolver(goalsFormSchema),
    defaultValues: {
      revenue_target: "",
      orders_target: "",
      clients_target: "",
    },
  })

  const { mutate, loading } = useMutationWithValidation<DashboardGoalsPayload>(form.setError)

  useEffect(() => {
    if (!open) return
    form.reset({
      revenue_target: toInputValue(goals?.revenue.target),
      orders_target: toInputValue(goals?.orders.target),
      clients_target: toInputValue(goals?.clients.target),
    })
  }, [open, goals, form])

  async function onSubmit(values: GoalsFormValues) {
    const saved = await mutate(endpoints.dashboard.goals, "PUT", {
      revenue_target: toNullableNumber(values.revenue_target),
      orders_target: toNullableNumber(values.orders_target),
      clients_target: toNullableNumber(values.clients_target),
    })

    if (!saved) {
      toast.error("Não foi possível salvar as metas.")
      return
    }

    invalidateCache(endpoints.dashboard.goals)
    toast.success("Metas do mês salvas.")
    onOpenChange(false)
    onSaved()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Metas do mês</DialogTitle>
          <DialogDescription>
            Defina receita, pedidos e clientes para o mês atual. Deixe em branco o que não quiser acompanhar.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="revenue_target"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Receita (R$)</FormLabel>
                  <FormControl>
                    <Input inputMode="decimal" placeholder="Ex: 15000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="orders_target"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pedidos</FormLabel>
                  <FormControl>
                    <Input inputMode="numeric" placeholder="Ex: 200" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="clients_target"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Clientes</FormLabel>
                  <FormControl>
                    <Input inputMode="numeric" placeholder="Ex: 80" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar metas
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
