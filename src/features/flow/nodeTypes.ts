export const NODE_TYPES = {
  TRIGGER: 'trigger',
  SEND_MESSAGE: 'sendMessage',
  DATE_TIME: 'dateTime',
  CONNECTOR: 'dateTimeConnector',
  ADD_COMMENT: 'addComment',
} as const

export type NodeTypes = (typeof NODE_TYPES)[keyof typeof NODE_TYPES]
