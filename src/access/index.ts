/**
 * Every access rule in the app lives here (ADR-0006, ADR-0019).
 * Collections and fields import these; none define rules inline.
 */
import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

export const ROLES = ['admin', 'editor'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = { id?: number | string; role?: Role | null } | null | undefined

export const isAdmin = (user: MaybeUser): boolean => user?.role === 'admin'

/** Anyone, signed in or not. REQ-013 (public media). */
export const anyone: Access = () => true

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

/**
 * The start of today in India time (Asia/Kolkata, UTC+5:30, no daylight saving).
 * A closing date counts as open through the whole of that day. REQ-019.
 */
export const startOfTodayInIndia = (now: Date = new Date()): Date => {
  const offsetMs = (5 * 60 + 30) * 60 * 1000
  const local = new Date(now.getTime() + offsetMs)
  local.setUTCHours(0, 0, 0, 0)
  return new Date(local.getTime() - offsetMs)
}

/**
 * Job openings (ADR-0035): signed-in users read everything; the public reads only
 * published openings with no closing date, or one that hasn't passed. REQ-014, REQ-019.
 */
export const openJobOrSignedIn: Access = ({ req: { user } }) => {
  if (user) return true
  const openAndPublished: Where = {
    and: [
      { _status: { equals: 'published' } },
      {
        or: [
          { closingDate: { exists: false } },
          { closingDate: { equals: null } },
          { closingDate: { greater_than_equal: startOfTodayInIndia().toISOString() } },
        ],
      },
    ],
  }
  return openAndPublished
}

/** Field-level: only admins may set or change it. REQ-009. */
export const adminOnlyField: FieldAccess = ({ req: { user } }) => isAdmin(user)
