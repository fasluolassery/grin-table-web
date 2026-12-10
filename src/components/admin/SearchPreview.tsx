'use client'

import { useFormFields } from '@payloadcms/ui'

import {
  cut,
  descriptionMeter,
  DESCRIPTION_FITS,
  titleMeter,
  TITLE_FITS,
  type Meter,
} from '@/lib/snippet'

const TONE = { good: '#1e7a46', warn: '#a35c00', bad: '#b3261e' } as const

const MeterLine = ({ label, meter }: { label: string; meter: Meter }) => (
  <p style={{ margin: '4px 0', fontSize: 13, color: TONE[meter.tone] }}>
    <span aria-hidden="true">●</span> {label}: {meter.note}
  </p>
)

/**
 * REQ-106 (Q219a, Q220a): above the search fields, how the page looks in Google's
 * results as it is typed, with a length meter for each, and the share card.
 */
export function SearchPreview({ site, card }: { site?: string; card?: string }) {
  const title = useFormFields(([fields]) => fields['seo.title']?.value as string | undefined)
  const description = useFormFields(
    ([fields]) => fields['seo.description']?.value as string | undefined,
  )
  const shareImage = useFormFields(([fields]) => fields['seo.shareImage']?.value)
  const address = site ? site.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'your site address'
  return (
    <div style={{ marginBottom: 24 }}>
      <p style={{ margin: '0 0 8px', fontWeight: 600 }}>In Google’s results</p>
      <div
        style={{
          maxWidth: 600,
          padding: 16,
          border: '1px solid var(--theme-elevation-150)',
          borderRadius: 8,
          background: '#fff',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <p style={{ margin: 0, fontSize: 14, color: '#202124' }}>{address}</p>
        <p style={{ margin: '4px 0', fontSize: 20, lineHeight: 1.3, color: '#1a0dab' }}>
          {cut(title, TITLE_FITS.max) || 'Page title'}
        </p>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.58, color: '#4d5156' }}>
          {cut(description, DESCRIPTION_FITS.max) || 'Description'}
        </p>
      </div>
      <MeterLine label="Page title" meter={titleMeter(title)} />
      <MeterLine label="Description" meter={descriptionMeter(description)} />
      {!shareImage && card && (
        <>
          <p style={{ margin: '16px 0 8px', fontWeight: 600 }}>
            Shared on WhatsApp and others, with no share image set
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={card}
            alt="The share card, made from the published logo and headline"
            width={360}
            height={189}
            style={{ borderRadius: 8, display: 'block' }}
          />
          <p style={{ margin: '4px 0', fontSize: 13 }}>
            Made from the published logo and headline.
          </p>
        </>
      )}
    </div>
  )
}
