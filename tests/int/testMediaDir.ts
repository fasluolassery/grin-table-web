import path from 'node:path'

/** REQ-077 (ADR-0058 Q126a): test uploads go here, never into media/. Emptied before each run. */
export const TEST_MEDIA_DIR = path.resolve('media-test')
