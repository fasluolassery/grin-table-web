import { describe, expect, it } from 'vitest'

import { addressLines } from '@/lib/address'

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
    expect(addressLines({ ...parts, town: null, pinCode: '' })).toEqual([
      'Central Plaza, Bypass Road',
      'Kerala',
    ])
    expect(addressLines(null)).toEqual([])
  })
  // The six-digit PIN code check is in restaurant.int.spec.ts (REQ-111).
})
