"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import Link from "next/link"
import { Check, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useToast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/contexts/auth-context"
import type { TrialStatus } from "@/contexts/auth-context"
import { AlbaTecLogo } from "@/components/albatec-logo"
import { PASSWORD_MIN_LENGTH } from "@/lib/password-policy"
import { trackFunnelEvent } from "@/lib/funnel-analytics"

const registerFormSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome"),
  email: z.string().trim().email("Informe um e-mail válido"),
  password: z.string().min(PASSWORD_MIN_LENGTH, `A senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres`),
})

type RegisterFormValues = z.infer<typeof registerFormSchema>

interface RegisterResponse {
  user: {
    id: number
    name: string
    email: string
    tenant: { id: number; uuid: string; name: string; slug: string }
  }
  token: string
  trial_status?: TrialStatus
  email_verified?: boolean
  email_verification_sent?: boolean
}

/** Próxima tela depois de confirmar o e-mail: configuração do restaurante (etapa 2). */
export const SETUP_PATH = "/onboarding/setup"

const BENEFITS = ["Sem cartão de crédito", "Pronto em poucos minutos", "Cancele quando quiser"]

export function RegisterForm({
  className,
  preSelectedPlanId,
  onSuccess,
  ...props
}: React.ComponentProps<"div"> & { preSelectedPlanId?: string; onSuccess?: () => void }) {
  const router = useRouter()
  const { toast } = useToast()
  const { setUser, setToken, setTrialStatus } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const submittingRef = useRef(false)
  const startedRef = useRef(false)

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: "", email: "", password: "" },
    mode: "onTouched",
  })

  const password = form.watch("password")
  const passwordOk = password.length >= PASSWORD_MIN_LENGTH

  function markStarted() {
    if (startedRef.current) return
    startedRef.current = true
    trackFunnelEvent("registration_started")
  }

  async function onSubmit(values: RegisterFormValues) {
    // Trava síncrona: o estado do botão só desabilita no próximo render.
    if (submittingRef.current) return
    submittingRef.current = true
    setIsLoading(true)

    try {
      const response = await apiClient.post<RegisterResponse>("/api/register", {
        ...values,
        ...(preSelectedPlanId ? { plan_id: preSelectedPlanId } : {}),
      })
      if (!response.success || !response.data?.token) {
        throw new Error(response.message || "Não foi possível criar a conta.")
      }

      const { token, user, trial_status, email_verified, email_verification_sent } = response.data
      setToken(token)
      setUser({
        id: String(user.id),
        name: user.name,
        email: user.email,
        email_verified: Boolean(email_verified),
        email_verified_at: email_verified ? new Date().toISOString() : null,
        tenant_id: String(user.tenant.id),
        tenant: { uuid: user.tenant.uuid, name: user.tenant.name, slug: user.tenant.slug },
      })
      if (trial_status) setTrialStatus(trial_status)

      trackFunnelEvent("registration_completed")
      if (trial_status?.is_trial) trackFunnelEvent("trial_started")
      onSuccess?.()

      if (email_verified) {
        router.push(SETUP_PATH)
      } else {
        const params = new URLSearchParams({ next: SETUP_PATH })
        if (email_verification_sent) params.set("sent", "1")
        router.push(`/auth/verify-email?${params.toString()}`)
      }
      // Sucesso: mantém o botão travado até a navegação.
      return
    } catch (error: unknown) {
      const err = error as { message?: string; errors?: Record<string, string[]> }
      let mappedField = false
      for (const [field, messages] of Object.entries(err.errors ?? {})) {
        if (field === "name" || field === "email" || field === "password") {
          form.setError(field, { type: "server", message: messages[0] })
          mappedField = true
        }
      }
      if (!mappedField) {
        toast({
          title: "Não foi possível criar sua conta",
          description: err.message || "Tente novamente em instantes.",
          variant: "destructive",
        })
      }
    }

    submittingRef.current = false
    setIsLoading(false)
  }

  return (
    <div className={cn("w-full", className)} {...props}>
      <div className="rounded-2xl border border-hairline bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex justify-center">
          <AlbaTecLogo href="/" variant="full" height={64} />
        </div>

        <h1 className="text-center text-2xl font-bold tracking-tight text-navy text-balance">
          Comece a transformar a gestão do seu restaurante.
        </h1>
        <p className="mt-2 text-center text-navy-muted text-balance">
          Organize seus pedidos, gerencie seu negócio e venda mais com o Alba Tec.
        </p>

        <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-navy-muted">
          {BENEFITS.map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-amethyst" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} onFocus={markStarted} noValidate className="mt-6 grid gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Seu nome</FormLabel>
                  <FormControl>
                    <Input autoComplete="name" placeholder="Como você se chama?" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" inputMode="email" placeholder="voce@restaurante.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Senha</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="new-password" aria-describedby="password-requirements" {...field} />
                  </FormControl>
                  <p
                    id="password-requirements"
                    className={cn("flex items-center gap-1.5 text-sm", passwordOk ? "text-emerald-700" : "text-navy-muted")}
                  >
                    <Check className={cn("h-4 w-4", passwordOk ? "opacity-100" : "opacity-40")} aria-hidden="true" />
                    Pelo menos {PASSWORD_MIN_LENGTH} caracteres
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="mt-2 h-12 w-full bg-amethyst text-base font-semibold text-white hover:bg-amethyst-hover"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {isLoading ? "Criando sua conta..." : "Criar minha conta"}
            </Button>

            <p className="text-center text-xs text-navy-muted">
              Ao criar a conta, você concorda com os{" "}
              <Link href="/termos" className="underline underline-offset-4 hover:text-navy">Termos de Serviço</Link> e a{" "}
              <Link href="/privacidade" className="underline underline-offset-4 hover:text-navy">Política de Privacidade</Link>.
            </p>
          </form>
        </Form>
      </div>

      <p className="mt-6 text-center text-sm text-navy-muted">
        Já tem uma conta?{" "}
        <Link href="/auth/login" className="font-medium text-amethyst underline-offset-4 hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  )
}
