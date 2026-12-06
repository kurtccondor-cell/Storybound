import { revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
} from 'payload'

type SluggedDocument = { id: string | number; slug?: string | null }

export const revalidateCatalogChange: CollectionAfterChangeHook<
  SluggedDocument
> = ({ doc, previousDoc, req }) => {
  if (req.context?.disableRevalidate) return doc
  revalidateTag('catalog', 'max')
  if (doc.slug) revalidateTag(`book:${doc.slug}`, 'max')
  if (previousDoc?.slug && previousDoc.slug !== doc.slug) {
    revalidateTag(`book:${previousDoc.slug}`, 'max')
  }
  return doc
}

export const revalidateCatalogDelete: CollectionAfterDeleteHook<
  SluggedDocument
> = ({ doc, req }) => {
  if (req.context?.disableRevalidate) return doc
  revalidateTag('catalog', 'max')
  if (doc?.slug) revalidateTag(`book:${doc.slug}`, 'max')
  return doc
}

export const revalidateCatalogMedia: CollectionAfterChangeHook = ({
  doc,
  req,
}) => {
  if (!req.context?.disableRevalidate) revalidateTag('catalog', 'max')
  return doc
}

export const revalidateCatalogMediaDelete: CollectionAfterDeleteHook = ({
  doc,
  req,
}) => {
  if (!req.context?.disableRevalidate) revalidateTag('catalog', 'max')
  return doc
}
