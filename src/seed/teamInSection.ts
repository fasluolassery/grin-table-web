import type { Payload } from 'payload'

import { moveIntoSection } from './moveIntoSection'

/**
 * REQ-113 (ADR-0062 Q257a): moves the published team members' photos, in their order, into
 * the Home page's Team section. See moveIntoSection for when it waits or removes.
 */
export const moveTeamIntoSection = (payload: Payload, backupDir?: string) =>
  moveIntoSection(
    payload,
    {
      old: ['team-members', '_team-members_versions'],
      blockType: 'team',
      field: 'photos',
      sectionName: 'Team',
      value: (members) => members.filter((m) => m.photo).map((m) => String(m.photo)),
      nameOf: (m) => `photo ${String(m.photo)}`,
    },
    backupDir,
  )
