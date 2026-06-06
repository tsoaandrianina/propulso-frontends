import AnalysisReporting from '@/features/analysis-reporting'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/analysis-reporting/')({
  component: AnalysisReporting,
})

