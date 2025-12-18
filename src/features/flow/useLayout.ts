import dagre from '@dagrejs/dagre'
import { Position, type Edge, type Node, useVueFlow } from '@vue-flow/core'

export const useLayout = () => {
  const { findNode } = useVueFlow()

  const layout = (nodes: Node[], edges: Edge[], direction: 'TB' | 'LR') => {
    const dagreGraph = new dagre.graphlib.Graph()
    dagreGraph.setDefaultEdgeLabel(() => ({}))

    const isHorizontal = direction === 'LR'
    dagreGraph.setGraph({ rankdir: direction, ranksep: 80, nodesep: 40, edgesep: 20 })

    nodes.forEach((node) => {
      const graphNode = findNode(node.id)
      dagreGraph.setNode(node.id, {
        width: graphNode?.dimensions?.width || 180,
        height: graphNode?.dimensions?.height || 60,
      })
    })

    edges.forEach((edge) => {
      dagreGraph.setEdge(edge.source, edge.target)
    })

    dagre.layout(dagreGraph)

    return nodes.map((node) => {
      const nodeWithPosition = dagreGraph.node(node.id)

      return {
        ...node,
        targetPosition: isHorizontal ? Position.Left : Position.Top,
        sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
        position: {
          x: nodeWithPosition.x - (node.dimensions?.width ?? 180) / 2,
          y: nodeWithPosition.y - (node.dimensions?.height ?? 60) / 2,
        },
      }
    })
  }

  return { layout }
}
