import { mongooseAdapter } from '@payloadcms/db-mongodb'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Enquiries } from './collections/Enquiries'
import { EventVideos } from './collections/EventVideos'
import { SignatureDishes } from './collections/SignatureDishes'
import { TeamMembers } from './collections/TeamMembers'
import { GalleryPhotos } from './collections/GalleryPhotos'
import { GalleryCategories } from './collections/GalleryCategories'
import { Locations } from './collections/Locations'
import { LISTS } from './collections/Lists'
import { MAX_VIDEO_BYTES } from './fields/uploads'
import { Header } from './globals/Header'
import { HomePage } from './globals/HomePage'
import { PrivacyPage } from './globals/PrivacyPage'
import { SiteDetails } from './globals/SiteDetails'
import { refreshSiteOnChange, refreshSiteOnSave } from './hooks/refreshSite'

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
      beforeDashboard: ['@/components/admin/NewEnquiries#NewEnquiries'], // ADR-0056 Q124
    },
    meta: {
      titleSuffix: ' - GrinTable', // ADR-0049 Q97a
      icons: [
        { rel: 'icon', url: '/brand-icon' },
        { rel: 'icon', url: '/brand-icon?scheme=dark', media: '(prefers-color-scheme: dark)' },
      ],
    },
  },
  // REQ-084: saving anything the page shows rebuilds it.
  collections: [
    Users,
    Media,
    TeamMembers,
    SignatureDishes,
    EventVideos,
    Enquiries,
    GalleryPhotos,
    GalleryCategories,
    Locations,
    ...LISTS,
  ].map(refreshSiteOnChange),
  globals: [SiteDetails, Header, HomePage, PrivacyPage].map(refreshSiteOnSave),
  // ADR-0047 Q93a: refuse anything over the largest allowed file (videos) before it's read.
  upload: { limits: { fileSize: MAX_VIDEO_BYTES } },
  graphQL: { disable: true }, // REQ-078 (ADR-0058 Q127a): the frontend reads the regular API
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  sharp,
})
