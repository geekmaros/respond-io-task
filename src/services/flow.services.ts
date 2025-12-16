import type { FlowApiNode } from '@/types/flow.types.ts'
import { toast } from 'vue-sonner'

const FLOW_ENDPOINT: string =
  'https://respond-io-fe-bucket.s3.ap-southeast-1.amazonaws.com/candidate-assessments/payload.json'

const CORS_PROXY = `https://corsproxy.io/?${encodeURIComponent(FLOW_ENDPOINT)}`

let flowCache: FlowApiNode[] = []

export const fetchFlow = async (): Promise<FlowApiNode[]> => {
  const response = await fetch(CORS_PROXY)

  if (!response.ok) {
    toast.error('Failed to fetch flow payload')
    throw new Error('Failed to fetch flow payload')
  }
  const data: FlowApiNode[] = await response.json()
  return data
}

export const createNode = async (node: FlowApiNode): Promise<FlowApiNode> => {
  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 500))
  flowCache = [...flowCache, node]
  toast.success('Node created')
  return node
}

export const updateNode = async (
  id: string,
  incomingNode: Partial<FlowApiNode>,
): Promise<FlowApiNode> => {
  let updateNode: FlowApiNode | null = null
  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 500))
  flowCache = flowCache.map((node) => {
    if (node.id === id) {
      toast.success('Node updated')
      return { ...node, ...incomingNode }
    }
    return node
  })

  if (!updateNode) {
    toast.error('Failed to update node')
    throw new Error(`Node with id ${id} not found`)
  }

  return updateNode
}

export const deleteNode = async (id: string): Promise<void> => {
  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 500))
  flowCache = flowCache.filter((node) => node.id !== id)
}
