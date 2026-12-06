'use client'

import type { ImageLoaderProps } from 'next/image'
import { figmaNextImageLoader } from '@payloadcms/figma/next-image-loader'

// Inside Figma Make use the platform loader. Locally, serve images as-is.
const isFigma = process.env.NEXT_PUBLIC_FIGMA === '1'

export default function loader(props: ImageLoaderProps): string {
  return isFigma ? (figmaNextImageLoader as (p: ImageLoaderProps) => string)(props) : props.src
}
