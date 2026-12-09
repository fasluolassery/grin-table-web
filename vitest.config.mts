import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    // Node, like the real server: Payload's file-type check fails in a simulated browser.
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    globalSetup: ['./tests/int/globalSetup.ts'],
    include: ['tests/int/**/*.int.spec.ts'],
    // Test files share one database and wipe it, so they must not run at the same time.
    fileParallelism: false,
  },
})
