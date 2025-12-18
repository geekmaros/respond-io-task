import dagre from '@dagrejs/dagre'
import { Position, type Edge, type Node, useVueFlow } from '@vue-flow/core'

const DEFAULT_NODE_WIDTH = 180
const DEFAULT_NODE_HEIGHT = 60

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
        width: graphNode?.dimensions?.width ?? DEFAULT_NODE_WIDTH,
        height: graphNode?.dimensions?.height ?? DEFAULT_NODE_HEIGHT,
      })
    })

    edges.forEach((edge) => {
      dagreGraph.setEdge(edge.source, edge.target)
    })

    dagre.layout(dagreGraph)

    return nodes.map((node) => {
      const nodeWithPosition = dagreGraph.node(node.id)
      const graphNode = findNode(node.id)
      const width = graphNode?.dimensions?.width ?? nodeWithPosition?.width ?? DEFAULT_NODE_WIDTH
      const height = graphNode?.dimensions?.height ?? nodeWithPosition?.height ?? DEFAULT_NODE_HEIGHT

      return {
        ...node,
        targetPosition: isHorizontal ? Position.Left : Position.Top,
        sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
        position: {
          x: nodeWithPosition.x - width / 2,
          y: nodeWithPosition.y - height / 2,
        },
      }
    })
  }

  return { layout }
}
