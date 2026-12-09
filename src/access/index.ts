/**
 * Every access rule in the app lives here (ADR-0006, ADR-0019).
 * Collections and fields import these; none define rules inline.
 */
import type { Access, FieldAccess, PayloadRequest } from 'payload'

export const ROLES = ['admin', 'editor'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = { id?: number | string; role?: Role | null } | null | undefined

export const isAdmin = (user: MaybeUser): boolean => user?.role === 'admin'

/** Anyone, signed in or not. REQ-013 (public media). */
export const anyone: Access = () => true

/** Nobody, not even admins: for values kept as they were saved. REQ-069, REQ-072. */
export const nobody = (): boolean => false

/** Any signed-in user, admin or editor. REQ-012. */
export const signedIn = ({ req: { user } }: { req: PayloadRequest }): boolean => Boolean(user)

/** Admins only. REQ-002, REQ-008; also for future settings (REQ-003). */
export const adminOnly: Access = ({ req: { user } }) => isAdmin(user)

/** Admins see everyone; other signed-in users only themselves. REQ-008. */
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isAdmin(user)) return true
  return { id: { equals: user.id } }
}

/**
 * Content with drafts (ADR-0032): signed-in users read everything, drafts included;
 * the public reads only published documents. REQ-014.
 */
export const publishedOrSignedIn: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

/** Field-level: only admins may set or change it. REQ-009. */
export const adminOnlyField: FieldAccess = ({ req: { user } }) => isAdmin(user)
