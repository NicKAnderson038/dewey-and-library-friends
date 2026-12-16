import type { CatalogItem } from './types'

/** The pretend catalogue used by the cataloguing quest. */
export const catalog: CatalogItem[] = [
  {
    title: 'The Midnight Library Cats',
    author: 'Priya Anand',
    isbn: '9780000000001',
    keywords: ['cat', 'cats', 'midnight', 'library'],
    shelf: 'Fiction — ANAND',
  },
  {
    title: 'Gardening with Ferrets',
    author: 'Tom Okafor',
    isbn: '9780000000002',
    keywords: ['garden', 'ferret', 'pets'],
    shelf: 'Pets — 636.9',
  },
  {
    title: 'A Field Guide to Arctic Bears',
    author: 'Ingrid Solberg',
    isbn: '9780000000003',
    keywords: ['bear', 'arctic', 'wildlife'],
    shelf: 'Nature — 599.78',
  },
]

export type SearchMode = 'title' | 'keyword' | 'author' | 'isbn'

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

/**
 * Title search is exact-ish (the way a strict title index behaves):
 * "The Midnight Library Cat" misses because the real title is plural.
 * Keyword, author, and ISBN searches are the rescue paths.
 */
export function searchCatalog(mode: SearchMode, query: string): CatalogItem[] {
  const q = norm(query)
  if (!q) return []
  switch (mode) {
    case 'title':
      return catalog.filter((item) => norm(item.title) === q)
    case 'keyword':
      return catalog.filter(
        (item) =>
          item.keywords.some((k) => q.includes(k) || k.includes(q)) ||
          norm(item.title).includes(q),
      )
    case 'author':
      return catalog.filter((item) => norm(item.author).includes(q))
    case 'isbn':
      return catalog.filter((item) => item.isbn === q.replace(/[-\s]/g, ''))
  }
}
