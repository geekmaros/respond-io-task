import type { FlowApiNode } from '@/types/flow.types.ts'
import { toast } from 'vue-sonner'

const FLOW_ENDPOINT: string =
  'https://respond-io-fe-bucket.s3.ap-southeast-1.amazonaws.com/candidate-assessments/payload.json'

const CORS_PROXY = `https://corsproxy.io/?${encodeURIComponent(FLOW_ENDPOINT)}`

let flowCache: FlowApiNode[] = []

export const fetchFlow = async (): Promise<FlowApiNode[]> => {
  if (flowCache.length) return flowCache
  const response = await fetch(CORS_PROXY)

  if (!response.ok) {
    toast.error('Failed to fetch flow payload')
    throw new Error('Failed to fetch flow payload')
  }
  const data: FlowApiNode[] = await response.json()
  flowCache = data
  return data
}

export const createNode = async (node: FlowApiNode): Promise<FlowApiNode> => {
  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 500))
  flowCache = [...flowCache, node]
  return node
}

export const updateNode = async (
  id: string,
  incomingNode: Partial<FlowApiNode>,
): Promise<FlowApiNode> => {
  let updatedNode: FlowApiNode | null = null
  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 500))
  flowCache = flowCache.map((node) => {
    if (String(node.id) === String(id)) {
      updatedNode = { ...node, ...incomingNode }
      return updatedNode
    }
    return node
  })

  if (!updatedNode) {
    toast.error('Failed to update node')
    throw new Error(`Node with id ${id} not found`)
  }

  return updatedNode
}

export const deleteNode = async (id: string): Promise<void> => {
  // Simulate API call delay
  console.log('Deleting node with id:', id)
  await new Promise((resolve) => setTimeout(resolve, 500))
  flowCache = flowCache.filter((node) => String(node.id) !== String(id))
}
