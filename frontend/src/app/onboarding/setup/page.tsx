import { LandingLightThemeLock } from "@/app/landing/components/landing-light-theme-lock"
import { RestaurantSetupForm } from "./components/restaurant-setup-form"

export default function RestaurantSetupPage() {
  return (
    <LandingLightThemeLock>
      <main className="flex min-h-svh items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg">
          <RestaurantSetupForm />
        </div>
      </main>
    </LandingLightThemeLock>
  )
}
