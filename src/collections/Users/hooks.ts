import { APIError, type CollectionBeforeChangeHook, type CollectionBeforeDeleteHook } from 'payload'

const countAdmins = async (req: Parameters<CollectionBeforeChangeHook>[0]['req']) =>
  (await req.payload.count({ collection: 'users', where: { role: { equals: 'admin' } }, req }))
    .totalDocs

/** REQ-010: the first user ever created is always an admin. */
export const firstUserIsAdmin: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create') return data
  const { totalDocs } = await req.payload.count({ collection: 'users', req })
  if (totalDocs === 0) return { ...data, role: 'admin' }
  return data
}

/** REQ-011: the last admin cannot be demoted. */
export const keepLastAdmin: CollectionBeforeChangeHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation !== 'update') return data
  const demoting = originalDoc?.role === 'admin' && data.role !== undefined && data.role !== 'admin'
  if (demoting && (await countAdmins(req)) <= 1) {
    throw new APIError(
      'The last admin cannot be demoted. Make another user admin first.',
      400,
      null,
      true,
    )
  }
  return data
}

/** REQ-011: the last admin cannot be deleted. */
export const keepLastAdminOnDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const doc = await req.payload.findByID({ collection: 'users', id, req, depth: 0 })
  if (doc.role === 'admin' && (await countAdmins(req)) <= 1) {
    throw new APIError(
      'The last admin cannot be deleted. Make another user admin first.',
      400,
      null,
      true,
    )
  }
}
