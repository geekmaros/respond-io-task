import { NODE_TYPES } from '@/features/flow/nodeTypes.ts'

export type NodeVisualConfig = {
  title: string
  icon: string
  borderColor: string
  iconColor: string
  tone?: 'default' | 'success' | 'danger'
}

export const NODE_CONFIG: Record<string, NodeVisualConfig> = {
  [NODE_TYPES.TRIGGER]: {
    title: 'Trigger',
    icon: 'mingcute:flash-line',
    borderColor: 'border-pink-300',
  },

  [NODE_TYPES.SEND_MESSAGE]: {
    title: 'Send Message',
    icon: 'majesticons:send-line',
    borderColor: 'border-green-300',
  },

  [NODE_TYPES.DATE_TIME]: {
    title: 'Business Hours',
    icon: 'material-symbols:event',
    borderColor: 'border-orange-300',
  },

  [NODE_TYPES.ADD_COMMENT]: {
    title: 'Add Comment',
    icon: 'uil:comment-alt-lines',
    borderColor: 'border-blue-300',
  },

  [NODE_TYPES.CONNECTOR]: {
    title: 'Connector',
    icon: '',
    borderColor: 'border-gray-300',
  },
}
