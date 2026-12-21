"use client"

import type { ComponentType } from 'react'
import { AppMobileFlowAnimation } from '@/app/landing/components/app-mobile-flow-animation'
import { DashboardFlowAnimation } from '@/app/landing/components/dashboard-flow-animation'
import { FinanceFlowAnimation } from '@/app/landing/components/finance-flow-animation'
import { LandingScreenshot } from '@/app/landing/components/landing-screenshot'
import { MenuFlowAnimation } from '@/app/landing/components/menu-flow-animation'
import { OperationFlowAnimation } from '@/app/landing/components/operation-flow-animation'
import { PdvFlowAnimation } from '@/app/landing/components/pdv-flow-animation'
import type { FeatureVisual as FeatureVisualData } from '@/lib/feature-showcase'

const ANIMATIONS: Record<Extract<FeatureVisualData, { kind: 'animation' }>['id'], ComponentType> = {
  app: AppMobileFlowAnimation,
  dashboard: DashboardFlowAnimation,
  finance: FinanceFlowAnimation,
  menu: MenuFlowAnimation,
  operation: OperationFlowAnimation,
  pdv: PdvFlowAnimation,
}

export function FeatureVisual({ visual }: { visual: FeatureVisualData }) {
  if (visual.kind === 'screenshot') {
    return <LandingScreenshot src={visual.src} alt={visual.alt} />
  }
  const Animation = ANIMATIONS[visual.id]
  return (
    <figure role="img" aria-label={visual.label} data-animation={visual.id}>
      <Animation />
    </figure>
  )
}
