import { describe, expect, it } from 'vitest'

import { GET as shareCard } from '@/app/(frontend)/share-card/route'
import { SHARE_CARD_PATH, shareImages } from '@/lib/seo'
import { cut, descriptionMeter, titleMeter } from '@/lib/snippet'

const chars = (n: number) => 'x'.repeat(n)

describe('REQ-106: search tools in the CMS (Q219a, Q220a)', () => {
  it('REQ-106: the title meter: missing is red, short or long is amber, 30 to 60 is green', () => {
    expect(titleMeter('').tone).toBe('bad')
    expect(titleMeter(chars(29)).tone).toBe('warn')
    expect(titleMeter(chars(30)).tone).toBe('good')
    expect(titleMeter(chars(60)).tone).toBe('good')
    expect(titleMeter(chars(61)).tone).toBe('warn')
  })

  it('REQ-106: the description meter: 70 to 160 is green', () => {
    expect(descriptionMeter('  ').tone).toBe('bad')
    expect(descriptionMeter(chars(69)).tone).toBe('warn')
    expect(descriptionMeter(chars(70)).tone).toBe('good')
    expect(descriptionMeter(chars(160)).tone).toBe('good')
    expect(descriptionMeter(chars(161)).tone).toBe('warn')
  })

  it('REQ-106: the preview cuts long text where Google would, with an ellipsis', () => {
    expect(cut('Short', 60)).toBe('Short')
    expect(cut(`${chars(60)}yy`, 60)).toBe(`${chars(60)}…`)
  })

  it('REQ-106: a shared link shows the share image, or else the branded card', () => {
    const photo = { url: '/api/media/file/a.jpg', mimeType: 'image/jpeg', width: 1200, height: 630 }
    expect(shareImages(photo, 'Hi')).toEqual([{ url: photo.url, width: 1200, height: 630 }])
    expect(shareImages(null, 'Every meal is a memory.')).toEqual([
      { url: SHARE_CARD_PATH, width: 1200, height: 630, alt: 'Every meal is a memory.' },
    ])
    expect(shareImages({ url: '/v.mp4', mimeType: 'video/mp4' }, 'x')[0].url).toBe(SHARE_CARD_PATH)
  })

  it('REQ-106: the card is a 1200×630 PNG, even when the logo cannot be read', async () => {
    const res = await shareCard(new Request('http://127.0.0.1:9/share-card'))
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    const png = Buffer.from(await res.arrayBuffer())
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  })
})
