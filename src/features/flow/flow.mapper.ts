import type { Node, Edge } from '@vue-flow/core'
import type { FlowApiNode } from '@/types/flow.types'
import { getEdgeRole, EDGE_STYLES, getNodeTone } from './edgeSemantics'

const normalizeParentId = (parentId: string | number | null | undefined): string | undefined => {
  if (parentId === -1 || parentId == null) return undefined
  return String(parentId)
}

export const mapToVueFlow = (nodes: FlowApiNode[]) => {
  const vueNodes: (Node & { parentId?: string })[] = nodes.map((node, index) => ({
    id: String(node.id),
    type: 'base',
    position: {
      x: index * 250,
      y: 100,
    },
    data: {
      nodeType: node.type,
      label: node.name ?? node.type,
      raw: node,
      tone: getNodeTone(node),
    },
    parentId: normalizeParentId(node.parentId),
    draggable: node.type !== 'dateTimeConnector',
  }))

  const nodeById = new Map(nodes.map((n) => [String(n.id), n]))

  const edges: Edge[] = nodes
    .map((target) => {
      const parentId = normalizeParentId(target.parentId)
      if (!parentId) return null

      const source = nodeById.get(parentId)
      if (!source) return null

      const role = getEdgeRole(source, target)

      return {
        id: `${source.id}-${target.id}`,
        source: String(source.id),
        target: String(target.id),
        type: 'smoothstep',
        style: {
          ...EDGE_STYLES[role],
          borderRadius: 8,
        },
        data: {
          role,
          canInsert: true,
          sourceId: String(source.id),
        },
      }
    })
    .filter(Boolean) as Edge[]

  return { nodes: vueNodes, edges }
}
