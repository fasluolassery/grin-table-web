import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { TeamMembers } from './collections/TeamMembers'
import { JobOpenings } from './collections/JobOpenings'
import { GalleryPhotos } from './collections/GalleryPhotos'
import { GalleryCategories } from './collections/GalleryCategories'
import { BanquetSpaces } from './collections/BanquetSpaces'
import { BanquetPackages } from './collections/BanquetPackages'
import { CateringServices } from './collections/CateringServices'
import { Locations } from './collections/Locations'
import { Posts } from './collections/Posts'
import { BlogCategories } from './collections/BlogCategories'
import { LISTS } from './collections/Lists'
import { generateDescription, generateImage, generateTitle } from './seo'
import { MAX_VIDEO_BYTES } from './fields/uploads'
import { Header } from './globals/Header'
import { SiteDetails } from './globals/SiteDetails'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    // ADR-0046: Grin Table's logo (uploaded in Site details) and name in the admin.
    components: {
      graphics: {
        Logo: '@/components/admin/BrandGraphics#BrandLogo',
        Icon: '@/components/admin/BrandGraphics#BrandIcon',
      },
    },
    meta: {
      titleSuffix: ' - Grin Table',
      icons: [
        { rel: 'icon', url: '/brand-icon' },
        { rel: 'icon', url: '/brand-icon?scheme=dark', media: '(prefers-color-scheme: dark)' },
      ],
    },
  },
  collections: [
    Users,
    Media,
    TeamMembers,
    JobOpenings,
    GalleryPhotos,
    GalleryCategories,
    BanquetSpaces,
    BanquetPackages,
    CateringServices,
    Locations,
    Posts,
    BlogCategories,
    ...LISTS,
  ],
  globals: [SiteDetails, Header],
  // ADR-0047 Q93a: refuse anything over the largest allowed file (videos) before it's read.
  upload: { limits: { fileSize: MAX_VIDEO_BYTES } },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  sharp,
  plugins: [
    // ADR-0041 Q71, REQ-039
    seoPlugin({
      collections: ['posts'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle,
      generateDescription,
      generateImage,
    }),
  ],
})
