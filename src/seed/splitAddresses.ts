import type { Payload } from 'payload'

import { splitAddress } from '@/lib/address'

/**
 * REQ-109: locations saved while the address was one box get it in parts, once.
 * Reads the stored record itself, because the new form cannot read the old text.
 */
export const splitStoredAddresses = async (payload: Payload) => {
  const { collection } = payload.db.collections.locations as unknown as {
    collection: {
      find: (q: object) => {
        toArray: () => Promise<{ _id: unknown; name: string; address?: unknown }[]>
      }
      updateOne: (q: object, u: object) => Promise<unknown>
    }
  }
  const split: string[] = []
  const toFinish: string[] = []
  for (const doc of await collection.find({ address: { $type: 'string' } }).toArray()) {
    const { complete, ...parts } = splitAddress(String(doc.address))
    await collection.updateOne({ _id: doc._id }, { $set: { address: parts } })
    ;(complete ? split : toFinish).push(doc.name)
  }
  return { split, toFinish }
}
