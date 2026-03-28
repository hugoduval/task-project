import { useTaskStore } from '@/stores/task.store'

export interface PredictionResult {
  estimatedMinutes: number
  confidence: 'high' | 'medium' | 'low'
  reasons: Reason[]
}

export interface Reason {
  type: 'keyword_match' | 'tag_history' | 'length_analysis' | 'default'
  label: string
  weight: number
}

const KEYWORD_MINUTES: Record<string, number> = {
  réunion: 60,
  call: 30,
  entretien: 45,
  meeting: 60,
  développement: 120,
  code: 90,
  coding: 90,
  bug: 60,
  fix: 45,
  hotfix: 30,
  feature: 180,
  fonctionnalité: 150,
  test: 60,
  testing: 60,
  tests: 60,
  review: 30,
  pr: 45,
  'pull request': 45,
  documentation: 90,
  docs: 60,
  write: 45,
  design: 120,
  ui: 90,
  interface: 90,
  api: 90,
  endpoint: 60,
  database: 90,
  db: 90,
  sql: 90,
  migration: 120,
  migrate: 90,
  refactor: 90,
  refactoring: 120,
  optimization: 60,
  optimiser: 60,
  deploy: 30,
  deployment: 30,
  déployer: 30,
  configuration: 45,
  config: 30,
  setup: 60,
  installation: 45,
  install: 30,
  research: 90,
  recherche: 90,
  analysis: 60,
  analyser: 45,
  rapport: 60,
  report: 45,
  presentation: 90,
  présentation: 90,
  email: 15,
  mail: 15,
  planning: 30,
  planification: 30,
  backlog: 30,
  estimation: 30,
  architecture: 120,
  architectural: 150,
  complex: 180,
  complexe: 180,
  simple: 30,
  quick: 15,
  rapide: 15,
  urgent: 45,
  urgente: 45,
}

const COMPLEXITY_MULTIPLIERS: Record<string, number> = {
  architecture: 1.5,
  refactor: 1.3,
  migration: 1.4,
  complex: 1.4,
  simple: 0.7,
  quick: 0.5,
  urgent: 0.8,
}

export function useTimePrediction() {
  const store = useTaskStore()

  function predict(title: string, description: string = '', tags: string[] = []): PredictionResult {
    const reasons: Reason[] = []
    let totalWeight = 0
    let totalMinutes = 0
    const text = `${title} ${description}`.toLowerCase()

    // 1. Keyword-based estimation
    let keywordMinutes = 0
    let keywordWeight = 0
    for (const [keyword, minutes] of Object.entries(KEYWORD_MINUTES)) {
      if (text.includes(keyword)) {
        keywordMinutes += minutes
        keywordWeight += 1
      }
    }
    if (keywordWeight > 0) {
      const avgKeywordMinutes = Math.round(keywordMinutes / keywordWeight)
      totalMinutes += avgKeywordMinutes * 0.4
      totalWeight += 0.4
      reasons.push({
        type: 'keyword_match',
        label: `${keywordWeight} mot(s)-clé(s) détecté(s)`,
        weight: 0.4,
      })
    }

    // 2. Tag-based history
    if (tags.length > 0) {
      const tagStats = tags.map((tag) => getTagAverage(tag)).filter((s) => s !== null) as number[]
      if (tagStats.length > 0) {
        const avgTagMinutes = tagStats.reduce((a, b) => a + b, 0) / tagStats.length
        totalMinutes += avgTagMinutes * 0.35
        totalWeight += 0.35
        reasons.push({
          type: 'tag_history',
          label: `Historique basé sur vos tags (${tags.join(', ')})`,
          weight: 0.35,
        })
      }
    }

    // 3. Length-based estimation
    const wordCount = text.split(/\s+/).filter((w) => w.length > 2).length
    if (wordCount > 0) {
      const baseMinutes = Math.max(15, Math.min(180, wordCount * 3))
      totalMinutes += baseMinutes * 0.25
      totalWeight += 0.25
      reasons.push({
        type: 'length_analysis',
        label: `Analyse de la longueur (${wordCount} mots significatifs)`,
        weight: 0.25,
      })
    }

    // Apply complexity multipliers
    let multiplier = 1
    for (const [keyword, mult] of Object.entries(COMPLEXITY_MULTIPLIERS)) {
      if (text.includes(keyword)) {
        multiplier *= mult
      }
    }

    // Default if no estimation
    if (totalWeight === 0) {
      totalMinutes = 60
      multiplier = 1
      reasons.push({
        type: 'default',
        label: 'Estimation par défaut',
        weight: 1,
      })
      totalWeight = 1
    }

    const finalMinutes = Math.max(15, Math.round((totalMinutes / totalWeight) * multiplier))
    const roundedMinutes = roundToNearest15(finalMinutes)

    const confidence = getConfidence(reasons, tags, store.tasks.length)

    return {
      estimatedMinutes: roundedMinutes,
      confidence,
      reasons,
    }
  }

  function getTagAverage(tag: string): number | null {
    const tagTasks = store.tasks.filter((t) => t.tags.includes(tag) && t.status === 'done')
    if (tagTasks.length === 0) return null
    const total = tagTasks.reduce((sum, t) => sum + t.estimatedMinutes, 0)
    return Math.round(total / tagTasks.length)
  }

  function getConfidence(
    reasons: Reason[],
    _tags: string[],
    totalTasks: number,
  ): 'high' | 'medium' | 'low' {
    const hasTagHistory = reasons.some((r) => r.type === 'tag_history')
    const hasKeywordMatch = reasons.some((r) => r.type === 'keyword_match')

    if (hasTagHistory && hasKeywordMatch) return 'high'
    if (hasTagHistory || hasKeywordMatch) return 'medium'
    if (totalTasks >= 5) return 'medium'
    return 'low'
  }

  function roundToNearest15(minutes: number): number {
    return Math.round(minutes / 15) * 15
  }

  function getExplanation(prediction: PredictionResult): string {
    const sortedReasons = [...prediction.reasons].sort((a, b) => b.weight - a.weight)
    const topReasons = sortedReasons.slice(0, 3)

    return topReasons
      .map((r) => {
        const percentage = Math.round(r.weight * 100)
        return `${r.label} (${percentage}%)`
      })
      .join(' → ')
  }

  return {
    predict,
    getExplanation,
    getTagAverage,
  }
}
