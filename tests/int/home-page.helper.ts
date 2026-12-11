import type { Payload } from 'payload'

/**
 * Removes the stored Home page and its versions, so a test starts from nothing. Saving over it
 * instead would keep fields the test doesn't send, such as a hero photo an earlier test file
 * set and then deleted, and that save would fail.
 */
export async function emptyHomePage(payload: Payload) {
  await payload.db.deleteVersions({ globalSlug: 'home-page', where: {} })
  const { globals } = payload.db as unknown as {
    globals: { deleteMany: (q: object) => Promise<unknown> }
  }
  await globals.deleteMany({ globalType: 'home-page' })
}
