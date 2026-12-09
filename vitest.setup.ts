// Load .env, then point tests at a separate database and uploads folder so they never touch dev data.
import 'dotenv/config'
import { TEST_MEDIA_DIR } from './tests/int/testMediaDir'

process.env.MEDIA_DIR = TEST_MEDIA_DIR

if (process.env.TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.TEST_DATABASE_URL

const dbName = new URL(process.env.DATABASE_URL ?? 'mongodb://x/none').pathname.slice(1)
if (!/-(test|ci)$/.test(dbName)) {
  throw new Error(
    `Tests wipe their database, so its name must end in -test or -ci (got "${dbName}"). Set TEST_DATABASE_URL in .env.`,
  )
}
