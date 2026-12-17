// Minimal typing for the one Node API the tests use, so the project does
// not need @types/node just to read the service worker source.
declare module 'node:fs' {
  export function readFileSync(path: URL, encoding: 'utf8'): string
}
