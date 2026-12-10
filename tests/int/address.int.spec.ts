import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { addressLines, splitAddress } from '@/lib/address'
import { splitStoredAddresses } from '@/seed/splitAddresses'

let payload: Payload
let n = 0
beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

const open = (address: Record<string, string>) => ({
  name: `Address ${Date.now()}-${++n}`,
  status: 'open' as const,
  address,
  mapUrl: 'https://maps.app.goo.gl/example',
  latitude: 10.98,
  longitude: 76.22,
  phones: ['+91 95264 48899'],
})
const parts = {
  street: 'Central Plaza, Bypass Road',
  town: 'Perinthalmanna',
  state: 'Kerala',
  pinCode: '679322',
}

describe('REQ-109: the address in parts (Q230a)', () => {
  it('REQ-109: the page shows the street lines, then "Town, State PIN"', () => {
    expect(addressLines({ ...parts, street: 'Central Plaza, Bypass Road\nNear Nesto' })).toEqual([
      'Central Plaza, Bypass Road',
      'Near Nesto',
      'Perinthalmanna, Kerala 679322',
    ])
    expect(addressLines(null)).toEqual([])
  })

  it('REQ-109: an open location needs every part, and a six-digit PIN code', async () => {
    for (const key of Object.keys(parts) as (keyof typeof parts)[])
      await expect(
        payload.create({ collection: 'locations', data: open({ ...parts, [key]: '' }) as never }),
        key,
      ).rejects.toThrow()
    for (const pin of ['67932', '6793222', 'ABCDEF', '079322'])
      await expect(
        payload.create({
          collection: 'locations',
          data: open({ ...parts, pinCode: pin }) as never,
        }),
        pin,
      ).rejects.toThrow()
    const ok = await payload.create({ collection: 'locations', data: open(parts) as never })
    expect(ok.address).toMatchObject(parts)
    await payload.delete({ collection: 'locations', id: ok.id })
  })

  it('REQ-109: a one-box address is split; what cannot be read stays in the street box', () => {
    expect(splitAddress('Central Plaza, Bypass Road\nPerinthalmanna, Kerala 679322')).toEqual({
      ...parts,
      complete: true,
    })
    expect(
      splitAddress(
        'Central Plaza, Bypass Road\nNear Nesto\nPerinthalmanna, Malappuram\nKerala 679322',
      ),
    ).toEqual({
      street: 'Central Plaza, Bypass Road\nNear Nesto',
      town: 'Perinthalmanna',
      state: 'Kerala',
      pinCode: '679322',
      complete: true,
    })
    expect(splitAddress('Main Road\nSomewhere')).toEqual({
      street: 'Main Road\nSomewhere',
      town: '',
      state: '',
      pinCode: '',
      complete: false,
    })
  })

  it('REQ-109: the one-off script splits a stored one-box address, and only that', async () => {
    const { collection } = payload.db.collections.locations as unknown as {
      collection: { insertOne: (d: object) => Promise<{ insertedId: unknown }> }
    }
    const name = `Old ${Date.now()}`
    const { insertedId } = await collection.insertOne({
      ...open(parts),
      name,
      address: 'Central Plaza, Bypass Road\nPerinthalmanna, Kerala 679322',
    })
    const first = await splitStoredAddresses(payload)
    expect(first.split).toContain(name)
    const doc = await payload.findByID({ collection: 'locations', id: String(insertedId) })
    expect(doc.address).toMatchObject(parts)
    // Run again: an address already in parts is left exactly as it is.
    const again = await splitStoredAddresses(payload)
    expect([...again.split, ...again.toFinish]).not.toContain(name)
    const after = await payload.findByID({ collection: 'locations', id: String(insertedId) })
    expect(after.address).toMatchObject(parts)
    await payload.delete({ collection: 'locations', id: String(insertedId) })
  })
})
