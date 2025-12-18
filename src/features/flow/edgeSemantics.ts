import type { FlowApiNode } from '@/types/flow.types'

export type EdgeRole = 'entry' | 'decision' | 'continuation' | 'comment'

export const getEdgeRole = (source: FlowApiNode, target: FlowApiNode): EdgeRole => {
  if (source.type === 'trigger') {
    return 'entry'
  }

  if (source.type === 'dateTime' && target.type === 'dateTimeConnector') {
    return 'decision'
  }

  if (source.type === 'dateTimeConnector' && target.type === 'sendMessage') {
    return 'decision'
  }

  return 'continuation'
}
export const TONE_COLORS: Record<EdgeRole, string> = {
  entry: '#ec4899',
  decision: '#f97316',
  continuation: '#22c55e',
  comment: '#5660da',
}

type EdgeStyle = {
  stroke: string
  strokeWidth: number
}

export const EDGE_STYLES: Record<EdgeRole, EdgeStyle> = {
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
  comment: {
    stroke: TONE_COLORS.comment, // green
    strokeWidth: 2,
  },
}

export const getNodeTone = (node: FlowApiNode): EdgeRole => {
  if (node.type === 'trigger') return 'entry'
  if (node.type === 'dateTime') return 'decision'
  if (node.type === 'dateTimeConnector') return 'continuation'
  if (node.type === 'addComment') return 'comment'
  return 'continuation'
}
