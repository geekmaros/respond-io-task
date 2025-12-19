import { describe, it, expect } from 'vitest'
import { mapToVueFlow } from '../flow.mapper'
import type { FlowApiNode } from '@/types/flow.types'

const nodes: FlowApiNode[] = [
  {
    id: '1',
    type: 'trigger',
    parentId: null,
    name: 'Trigger',
    data: {},
  },
  {
    id: '2',
    type: 'sendMessage',
    parentId: '1',
    name: 'Send',
    data: { payload: [] },
  },
  {
    id: '3',
    type: 'addComment',
    parentId: '1',
    name: 'Comment',
    data: { comment: 'text' },
  },
]

describe('mapToVueFlow', () => {
  it('maps nodes and edges with orthogonal connectors', () => {
    const { nodes: vueNodes, edges } = mapToVueFlow(nodes)

    expect(vueNodes).toHaveLength(3)
    expect(vueNodes[0]).toMatchObject({
      id: '1',
      type: 'base',
      data: expect.objectContaining({
        label: 'Trigger',
      }),
    })

    expect(edges).toHaveLength(2)
    expect(edges[0]).toMatchObject({
      source: '1',
      target: '2',
      type: 'smoothstep',
      data: expect.objectContaining({
        sourceId: '1',
      }),
    })
  })

  it('ignores nodes without valid parents', () => {
    const orphanNode: FlowApiNode = {
      id: 'orphan',
      type: 'sendMessage',
      parentId: '-1',
      data: {},
    }

    const { edges } = mapToVueFlow([...nodes, orphanNode])
    expect(edges.length).toBe(2)
    expect(edges.find((edge) => edge.target === 'orphan')).toBeUndefined()
  })
})
