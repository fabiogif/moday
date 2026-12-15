import { LandingLightThemeLock } from "@/app/landing/components/landing-light-theme-lock"
import { RegisterForm } from "./components/register-form"

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>
}) {
  const params = await searchParams

  return (
    <LandingLightThemeLock>
      <main className="flex min-h-svh items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <RegisterForm preSelectedPlanId={params.plan} />
        </div>
      </main>
    </LandingLightThemeLock>
  )
}
