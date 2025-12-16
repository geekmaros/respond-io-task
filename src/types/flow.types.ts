export interface FlowApiNode {
  id: string
  type: string
  parentId: string | null
  name?: string
  data: Record<string, any>
}
