"use client"

import { useEffect, useState } from "react"
import { Eye, MoreHorizontal } from "lucide-react"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useAuthenticatedApi } from "@/hooks/use-authenticated-api"

interface Transaction {
  id: number
  identify: string
  client: {
    name: string
    email: string
  }
  table: string | null
  total: number
  formatted_total: string
  status: string
  payment_method: string
  created_at: string
  created_at_human: string
}

const statusConfig: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
  "Pendente": { variant: "secondary", label: "Pendente" },
  "Aceito": { variant: "secondary", label: "Aceito" },
  "Preparo": { variant: "secondary", label: "Preparo" },
  "Concluído": { variant: "default", label: "Concluído" },
  "Cancelado": { variant: "destructive", label: "Cancelado" },
}

export function RecentTransactions() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const router = useRouter()

  const { data: transactionsData, loading, error, refetch } = useAuthenticatedApi<{
    transactions: Transaction[]
  }>(
    '/api/dashboard/recent-transactions',
    { immediate: false }
  )

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      refetch()
    }
  }, [authLoading, isAuthenticated, refetch])

  useEffect(() => {
    if (transactionsData) {
      setTransactions(transactionsData.transactions)
    }
  }, [transactionsData])

  function handleViewOrderDetails(transaction: Transaction) {
    router.push(`/orders?view=${transaction.identify}`)
  }

  if (authLoading || loading) {
    return (
      <Card className="min-w-0 overflow-hidden">
        <CardHeader>
          <CardTitle>Transações Recentes</CardTitle>
          <CardDescription>Últimas transações do cliente</CardDescription>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-32 max-w-full" />
                  <Skeleton className="h-3 w-24 max-w-full" />
                </div>
                <Skeleton className="h-6 w-16 shrink-0" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader>
        <div className="min-w-0 space-y-1.5">
          <CardTitle className="truncate">Transações Recentes</CardTitle>
          <CardDescription className="line-clamp-2">
            Últimas transações do cliente
          </CardDescription>
        </div>
        <CardAction>
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0"
            onClick={() => router.push("/orders")}
          >
            Ver todas
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <div className="space-y-3">
          {error && transactions.length === 0 ? (
            <div className="space-y-2 py-4 text-center">
              <p className="text-sm text-muted-foreground">Não foi possível carregar as transações.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="text-sm font-medium text-primary hover:underline"
              >
                Tentar novamente
              </button>
            </div>
          ) : transactions.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">Nenhuma transação encontrada</p>
          ) : (
            transactions.map((transaction) => {
              const statusInfo = statusConfig[transaction.status] || { variant: "outline" as const, label: transaction.status }
              const initials = transaction.client.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)

              return (
                <div
                  key={transaction.id}
                  className="flex min-w-0 items-start gap-3"
                >
                  <Avatar className="mt-0.5 h-9 w-9 shrink-0">
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex min-w-0 items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-medium leading-none">
                        {transaction.client.name}
                      </p>
                      <p className="shrink-0 text-sm font-medium tabular-nums leading-none">
                        {transaction.formatted_total}
                      </p>
                    </div>

                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <p className="min-w-0 truncate text-xs text-muted-foreground">
                        {transaction.client.email || transaction.identify}
                      </p>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="hidden text-xs text-muted-foreground whitespace-nowrap sm:inline">
                          {transaction.created_at_human}
                        </span>
                        <Badge variant={statusInfo.variant} className="max-w-[5.5rem] truncate text-xs">
                          {statusInfo.label}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 shrink-0"
                              aria-label="Ações da transação"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewOrderDetails(transaction)}>
                              <Eye className="mr-2 h-4 w-4" />
                              Ver detalhes
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground sm:hidden">
                      {transaction.created_at_human}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
