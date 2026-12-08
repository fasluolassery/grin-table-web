import type {
  GenerateDescription,
  GenerateImage,
  GenerateTitle,
} from '@payloadcms/plugin-seo/types'

/** REQ-039: what the SEO tab's "Generate" buttons fill in (ADR-0041 Q71). */
export const generateTitle: GenerateTitle<{ title?: string }> = ({ doc }) =>
  doc?.title ? `${doc.title} | Grin Table` : 'Grin Table'

export const generateDescription: GenerateDescription<{ summary?: string }> = ({ doc }) =>
  doc?.summary ?? ''

export const generateImage: GenerateImage<{
  coverImage?: number | string | { id: number | string }
}> = ({ doc }) => {
  const cover = doc?.coverImage
  return typeof cover === 'object' && cover !== null ? cover.id : (cover ?? '')
}
