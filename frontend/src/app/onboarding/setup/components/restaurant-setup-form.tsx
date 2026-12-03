"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/contexts/auth-context"
import { apiClient, endpoints } from "@/lib/api-client"
import { maskPhone } from "@/lib/masks"
import { AlbaTecLogo } from "@/components/albatec-logo"
import { trackFunnelEvent } from "@/lib/funnel-analytics"
import { RESTAURANT_SEGMENTS, isProvisionalRestaurantName } from "@/lib/onboarding"

const segmentValues = RESTAURANT_SEGMENTS.map((s) => s.value) as [string, ...string[]]

const setupSchema = z.object({
  name: z.string().trim().min(3, "Informe o nome do restaurante (mínimo 3 caracteres)").max(255),
  segment: z.enum(segmentValues, { message: "Escolha o tipo do estabelecimento" }),
  phone: z
    .string()
    .optional()
    .refine((v) => !v || v.replace(/\D/g, "").length >= 10, "Telefone incompleto"),
})

type SetupValues = z.infer<typeof setupSchema>

interface TenantResponse {
  uuid: string
  name: string
  slug: string
  segment?: string
}

/** Etapa 2 do cadastro: dados mínimos do restaurante. CNPJ e demais dados ficam em Configurações > Empresa. */
export function RestaurantSetupForm() {
  const router = useRouter()
  const { toast } = useToast()
  const { user, setUser, isLoading: authLoading } = useAuth()
  const [isSaving, setIsSaving] = useState(false)
  const savingRef = useRef(false)

  const tenant = user?.tenant
  const form = useForm<SetupValues>({
    resolver: zodResolver(setupSchema),
    defaultValues: { name: "", segment: undefined, phone: "" },
  })

  // Pré-preenche quando a sessão carrega; o nome provisório gerado no cadastro não é sugerido.
  useEffect(() => {
    if (tenant?.name && !isProvisionalRestaurantName(tenant.name) && !form.getValues("name")) {
      form.setValue("name", tenant.name)
    }
  }, [tenant?.name, form])

  useEffect(() => {
    if (!authLoading && user && !user.email_verified) {
      router.replace("/auth/verify-email?next=/onboarding/setup")
    }
  }, [authLoading, user, router])

  async function onSubmit(values: SetupValues) {
    if (!tenant?.uuid || savingRef.current) return
    savingRef.current = true
    setIsSaving(true)

    try {
      const response = await apiClient.put<TenantResponse>(endpoints.tenant.byUuid(tenant.uuid), {
        name: values.name.trim(),
        segment: values.segment,
        ...(values.phone ? { phone: values.phone.replace(/\D/g, "") } : {}),
      })
      if (!response.success || !response.data) {
        throw new Error(response.message || "Não foi possível salvar.")
      }

      if (user) {
        setUser({
          ...user,
          tenant: {
            uuid: response.data.uuid,
            name: response.data.name,
            slug: response.data.slug,
            segment: response.data.segment,
          },
        })
      }
      trackFunnelEvent("restaurant_setup_completed", { segment: values.segment })
      router.push("/dashboard")
      return
    } catch (error: unknown) {
      const err = error as { message?: string; errors?: Record<string, string[]> }
      let mapped = false
      for (const [field, messages] of Object.entries(err.errors ?? {})) {
        if (field === "name" || field === "segment" || field === "phone") {
          form.setError(field, { type: "server", message: messages[0] })
          mapped = true
        }
      }
      if (!mapped) {
        toast({ title: "Não foi possível salvar", description: err.message || "Tente novamente.", variant: "destructive" })
      }
    }

    savingRef.current = false
    setIsSaving(false)
  }

  return (
    <div className="w-full">
      <div className="rounded-2xl border border-hairline bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex justify-center">
          <AlbaTecLogo variant="full" height={64} />
        </div>
        <p className="text-center text-sm font-medium text-amethyst">Etapa 2 de 2</p>
        <h1 className="mt-1 text-center text-2xl font-bold tracking-tight text-navy text-balance">
          Conte um pouco sobre o seu restaurante
        </h1>
        <p className="mt-2 text-center text-navy-muted text-balance">
          Usamos isso para montar sua loja online e o painel. Leva menos de um minuto.
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-6 grid gap-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do restaurante</FormLabel>
                  <FormControl>
                    <Input autoComplete="organization" placeholder="Ex.: Cantina da Praça" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="segment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel id="segment-label">Tipo de estabelecimento</FormLabel>
                  <div role="radiogroup" aria-labelledby="segment-label" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {RESTAURANT_SEGMENTS.map((option) => {
                      const selected = field.value === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => field.onChange(option.value)}
                          className={cn(
                            "min-h-11 rounded-md border px-2 py-2 text-sm font-medium transition-colors",
                            selected
                              ? "border-amethyst bg-amethyst/10 text-navy ring-1 ring-amethyst"
                              : "border-hairline bg-white text-navy hover:border-navy/30",
                          )}
                        >
                          {option.label}
                        </button>
                      )
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Telefone / WhatsApp <span className="font-normal text-navy-muted">(opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="(11) 99999-9999"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(maskPhone(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isSaving || !tenant?.uuid}
              aria-busy={isSaving}
              className="mt-1 h-12 w-full bg-amethyst text-base font-semibold text-white hover:bg-amethyst-hover"
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {isSaving ? "Salvando..." : "Ir para o meu painel"}
            </Button>
          </form>
        </Form>
      </div>

      <p className="mt-6 text-center text-sm text-navy-muted">
        <Link href="/dashboard" className="underline underline-offset-4 hover:text-navy">
          Fazer isso depois
        </Link>
      </p>
    </div>
  )
}
