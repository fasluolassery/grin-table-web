import type { Payload } from 'payload'

import { moveIntoSection } from './moveIntoSection'

/**
 * REQ-112 (ADR-0062 Q257a): moves the published signature dishes, in their order, into the
 * Home page's Signature dishes section. See moveIntoSection for when it waits or removes.
 */
export const moveDishesIntoSection = (payload: Payload, backupDir?: string) =>
  moveIntoSection(
    payload,
    {
      old: ['signature-dishes', '_signature-dishes_versions'],
      blockType: 'dishes',
      field: 'dishes',
      sectionName: 'Signature dishes',
      value: (dishes) =>
        dishes
          .filter((d) => d.photo)
          .map((d) => ({ name: String(d.name), photo: String(d.photo) })),
      nameOf: (d) => String(d.name),
    },
    backupDir,
  )
