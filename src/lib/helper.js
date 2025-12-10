export function parseDataChunks(rawContent) {
  return rawContent
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('data:'))
    .filter((line) => line !== 'Internal Classification:')
    .filter((line) => line !== 'Classification data:')
    .filter((line) => line !== 'Navigation data:')
    .map((line) => line.replace(/^data:\s*/, ''))
    .join('\n');
}
