import type { FlowType } from '@/types/flow'

export interface AnalysisMovement {
  flowId: string
  type: FlowType
  quantity: number
  at: string
  stockAfter: number
}

export interface AvailabilityAnalysis {
  productId: string
  designation: string
  unit: string
  targetDate: string
  referenceDate: string
  referenceQuantity?: number
  quantityAvailable: number
  calculation: 'reverse_completed_movements' | 'chronological_known_flows' | 'completed_movements_only'
  isProjection: boolean
  ruptureDetected: boolean
  firstRupture: AnalysisMovement | null
  appliedFlowCount: number
  inProgressFlowCount: number
}

export interface RotationAnalysis {
  productId: string
  designation: string
  unit: string
  currentQuantity: number
  mode: 'automatic' | 'custom'
  period: { from: string; to: string; days: number }
  completedFlowCount: number
  incomingQuantity: number
  outgoingQuantity: number
  averageDailyIncoming: number
  averageDailyOutgoing: number
  netDailyConsumption: number
  meanDailyNetChange: number
  standardDeviationDailyNetChange: number
  observationDaysWithMovement: number
  outgoingFlowCount: number
  distinctOutgoingDays: number
  historySufficient: boolean
  estimationMethod: string
  limitation: string | null
  estimatedDaysToRupture: number | null
  estimatedRuptureDate: string | null
}

export interface RuptureAnalysis {
  productId: string
  designation: string
  unit: string
  analyzedAt: string
  currentQuantity: number
  confirmedRupture: AnalysisMovement | null
  confirmedRuptureCount: number
  certainFutureRupture: AnalysisMovement | null
  estimatedRupture: { date: string; daysRemaining: number; basedOn: string; netDailyConsumption: number } | null
  rotationHistorySufficient: boolean
  rotationLimitation: string | null
  pendingFlowCount: number
  message: string
}

export interface CustomAnalysisPeriod {
  mode: 'custom'
  from: string
  to: string
}

export interface AutomaticAnalysisPeriod {
  mode: 'automatic'
}

export type AnalysisPeriod = CustomAnalysisPeriod | AutomaticAnalysisPeriod
