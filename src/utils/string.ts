export const humanizeCamelCase = (value: string): string => {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2') // split camelCase
    .replace(/^./, (char) => char.toUpperCase()) // capitalize first letter
}
