export const humanizeCamelCase = (value: string): string => {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2') // split camelCase
    .replace(/^./, (char) => char.toUpperCase()) // capitalize first letter
}

export const truncate = (value: string, limit = 72) => {
  if (value.length <= limit) return value
  return `${value.slice(0, limit)}…`
}
