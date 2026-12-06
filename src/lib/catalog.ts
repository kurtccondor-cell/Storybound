import 'server-only'

import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

export const getCatalog = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const [books, categories] = await Promise.all([
      payload.find({
        collection: 'books',
        limit: 100,
        sort: 'title',
        depth: 2,
        overrideAccess: false,
      }),
      payload.find({
        collection: 'categories',
        limit: 100,
        sort: 'name',
        depth: 0,
        overrideAccess: false,
      }),
    ])
    return { books: books.docs, categories: categories.docs }
  },
  ['storybound-catalog'],
  { tags: ['catalog'] },
)

export const getBookBySlug = (slug: string) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config })
      const result = await payload.find({
        collection: 'books',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 2,
        overrideAccess: false,
      })
      return result.docs[0] ?? null
    },
    ['storybound-book', slug],
    { tags: ['catalog', `book:${slug}`] },
  )()

export const getReviewsForBook = (bookID: string | number, slug: string) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config })
      const result = await payload.find({
        collection: 'reviews',
        where: {
          and: [
            { book: { equals: bookID } },
            { status: { equals: 'approved' } },
          ],
        },
        limit: 30,
        sort: '-createdAt',
        depth: 1,
        overrideAccess: false,
      })
      return result.docs
    },
    ['storybound-reviews', String(bookID)],
    { tags: ['catalog', `book:${slug}`] },
  )()
