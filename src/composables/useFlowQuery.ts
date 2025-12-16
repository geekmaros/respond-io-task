import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { fetchFlow, createNode, updateNode, deleteNode } from '@/services/flow.services.ts'
import type { FlowApiNode } from '@/types/flow.types.ts'

export const useFlowQuery = () => {
  return useQuery<FlowApiNode[]>({
    queryKey: ['flow'],
    queryFn: fetchFlow,
  })
}

export const useCreateNodeMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createNode,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flow'] })
    },
  })
}

export const useUpdateNodeMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FlowApiNode> }) => updateNode(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flow'] })
    },
  })
}

export const useDeleteNodeMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteNode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flow'] })
    },
  })
}
