// Minimal typing for the Node APIs the tests use, so the project does
// not need @types/node just to read the service worker source and check
// narration MP3s exist.
declare module 'node:fs' {
  export function readFileSync(path: URL, encoding: 'utf8'): string
  export function existsSync(path: URL): boolean
  export function statSync(path: URL): { size: number }
}
