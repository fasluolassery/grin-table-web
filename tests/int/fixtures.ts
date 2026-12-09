import { readFileSync } from 'node:fs'
import path from 'node:path'

/** A real 0.1-second, 16×16 MP4 (made with ffmpeg), for tests that need a video file. */
export const TINY_MP4 = readFileSync(path.resolve(__dirname, '../fixtures/tiny.mp4'))
