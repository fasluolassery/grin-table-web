import { rm } from 'node:fs/promises'

import { TEST_MEDIA_DIR } from './testMediaDir'

/** REQ-077: start every run with an empty test uploads folder. */
export default async function emptyTestMedia() {
  await rm(TEST_MEDIA_DIR, { recursive: true, force: true })
}
