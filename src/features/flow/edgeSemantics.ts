import type { FlowApiNode } from '@/types/flow.types'

export type EdgeRole = 'entry' | 'decision' | 'continuation'

export const getEdgeRole = (source: FlowApiNode, target: FlowApiNode): EdgeRole => {
  if (source.type === 'trigger') {
    return 'entry'
  }

  if (source.type === 'dateTime' && target.type === 'dateTimeConnector') {
    return 'decision'
  }

  return 'continuation'
}
export const TONE_COLORS: Record<EdgeRole, string> = {
  entry: '#ec4899', // pink
  decision: '#f97316', // orange
  continuation: '#22c55e', // green
}

export const EDGE_STYLES: Record<EdgeRole, { stroke: string; strokeWidth: number }> = {
  entry: {
    stroke: TONE_COLORS.entry, // pink
    strokeWidth: 2,
  },
  decision: {
    stroke: TONE_COLORS.decision, // orange
    strokeWidth: 2,
  },
  continuation: {
    stroke: TONE_COLORS.continuation, // green
    strokeWidth: 2,
  },
}

export const getNodeTone = (node: FlowApiNode): EdgeRole => {
  if (node.type === 'trigger') return 'entry'
  if (node.type === 'dateTime') return 'decision'
  if (node.type === 'dateTimeConnector') return 'continuation'
  return 'continuation'
}
