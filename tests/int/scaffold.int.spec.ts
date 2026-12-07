import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

describe('Payload scaffold', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('REQ-001: has an auth-enabled users collection for admin sign-in', () => {
    const users = payload.collections.users.config
    expect(users.auth).toBeTruthy()
    expect(payload.config.admin.user).toBe('users')
  })

  it('REQ-005: has an upload-enabled media collection', () => {
    expect(payload.collections.media.config.upload).toBeTruthy()
  })

  it('REQ-006: media alt text is required', () => {
    const alt = payload.collections.media.config.fields.find((f) => 'name' in f && f.name === 'alt')
    expect(alt && 'required' in alt && alt.required).toBe(true)
  })

  it('connects to MongoDB and can query users', async () => {
    const users = await payload.find({ collection: 'users', limit: 1 })
    expect(users.docs).toBeInstanceOf(Array)
  })
})
