import { expect, test, type Page } from '@playwright/test'

import { open } from './helpers'

/**
 * ADR-0063 (Q266a): how quickly the page answers a tap, on a phone. The checks run on a fast
 * computer, so the phone's slower processor is copied as Lighthouse does: 4 times slower.
 */
const PHONE_SLOWDOWN = 4
/** Google's "good" mark for responding to a tap (INP). */
const TAP_LIMIT_MS = 200

/** The limit for the first screen to be ready, in milliseconds (Q267a, Q270a, Q274a). */
const FIRST_SCREEN_LIMIT_MS = 3000

async function asAPhone(page: Page, { network = false } = {}) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: PHONE_SLOWDOWN })
  if (!network) return
  // Q274a: a typical 4G connection. Lighthouse's check (REQ-116) covers slow 4G.
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (9 * 1024 * 1024) / 8,
    uploadThroughput: (1.5 * 1024 * 1024) / 8,
  })
}

/**
 * REQ-118 (Q270a): when the first screen is ready: the opening veil has lifted, the fonts are
 * in, and every photo and video in the first screen is drawn. Watched on every frame from the
 * start, before any of the page's own scripts.
 */
async function watchFirstScreen(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { firstScreen?: number; firstScreenWhat?: string }
    const drawn = (el: Element) => {
      if (el instanceof HTMLImageElement) return el.complete && el.naturalWidth > 1
      if (el instanceof HTMLVideoElement) {
        if (el.readyState >= 2) return true
        if (!el.poster) return false
        const still = new Image()
        still.src = el.poster
        return still.complete && still.naturalWidth > 1
      }
      return true
    }
    const check = () => {
      const veil = document.querySelector('.veil')
      const veilGone =
        !veil ||
        getComputedStyle(veil).display === 'none' ||
        getComputedStyle(veil).visibility === 'hidden' ||
        veil.getBoundingClientRect().bottom <= 0
      const inView = [...document.querySelectorAll('img, video')].filter((el) => {
        if (el.closest('.veil')) return false
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0
      })
      const fonts = document.fonts.status === 'loaded'
      const waiting = inView.filter((el) => !drawn(el))
      if (document.readyState !== 'loading' && veilGone && fonts && waiting.length === 0) {
        w.firstScreen = performance.now()
        w.firstScreenWhat = `${inView.length} photo(s) or video(s) in the first screen`
        return
      }
      requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
  })
}

/** Records every tap, key press and click the browser times, as it does for INP. */
async function timeTaps(page: Page) {
  await page.addInitScript(() => {
    const taps: { id: number; name: string; ms: number; on: string }[] = []
    ;(window as unknown as { taps: typeof taps }).taps = taps
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEventTiming & {
        interactionId?: number
      })[]) {
        if (!e.interactionId) continue
        const el = e.target as Element | null
        const on = el ? `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}` : '?'
        taps.push({ id: e.interactionId, name: e.name, ms: e.duration, on })
      }
    }).observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit)
  })
}

/** Each interaction's response time: its slowest event, as INP counts it. */
async function slowest(page: Page) {
  await page.waitForTimeout(500) // the last events are reported once they have painted
  const taps = await page.evaluate(
    () =>
      (window as unknown as { taps: { id: number; name: string; ms: number; on: string }[] }).taps,
  )
  const byTap = new Map<number, { ms: number; what: string }>()
  for (const t of taps) {
    const seen = byTap.get(t.id)
    if (!seen || t.ms > seen.ms) byTap.set(t.id, { ms: t.ms, what: `${t.name} on ${t.on}` })
  }
  return [...byTap.values()].sort((a, b) => b.ms - a.ms)
}

test.describe('REQ-117: the page answers taps quickly on a phone (Q266a)', () => {
  test('REQ-117: the menu, the buttons and the enquiry form each respond within 200 ms', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'measured on a phone')
    // With motion on, as most visitors see it: the animations are part of each response.
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await timeTaps(page)
    await open(page, '/')
    await page.waitForTimeout(3000) // past the opening veil
    await asAPhone(page)

    const toggle = page.locator('.menu-toggle')
    await toggle.tap()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await toggle.tap()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    const form = page.locator('form[data-enquiry]')
    await form.scrollIntoViewIfNeeded()
    await form.locator('label.seg-opt').nth(1).tap()
    await form.locator('label.seg-opt').nth(0).tap()
    await form.locator('.date-btn').tap()
    await form.locator('.date-btn').tap()
    await form.locator('#e-name').tap()
    await page.keyboard.type('Ab')
    await form.locator('button[type="submit"]').tap()
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible()

    const taps = await slowest(page)
    const report = taps.map((t) => `${Math.round(t.ms)} ms: ${t.what}`).join('\n')
    test.info().annotations.push({ type: 'slowest taps', description: report })
    expect(taps.length, 'the browser timed the taps').toBeGreaterThan(5)
    expect(taps[0].ms, report).toBeLessThanOrEqual(TAP_LIMIT_MS)
  })
})

test.describe('REQ-118: the first screen is ready within 3 s on a phone (Q267a, Q270a)', () => {
  test("REQ-118: veil lifted, fonts in, and the first screen's photos and videos drawn", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'measured on a phone')
    await page.emulateMedia({ reducedMotion: 'no-preference' }) // with the opening veil
    await watchFirstScreen(page)
    await asAPhone(page, { network: true })
    await page.goto('/')
    const handle = await page.waitForFunction(
      () => (window as unknown as { firstScreen?: number }).firstScreen,
      null,
      { timeout: 20_000 },
    )
    const ms = (await handle.jsonValue()) as number
    const what = await page.evaluate(
      () => (window as unknown as { firstScreenWhat: string }).firstScreenWhat,
    )
    test
      .info()
      .annotations.push({ type: 'first screen', description: `${Math.round(ms)} ms, ${what}` })
    expect(ms, what).toBeLessThanOrEqual(FIRST_SCREEN_LIMIT_MS)
    // Q273a: the phone got a copy at most 1600 pixels wide, not the full-size original.
    const picked = await page.evaluate(
      () => document.querySelector<HTMLImageElement>('.hero-photo img')?.currentSrc ?? '',
    )
    expect(picked, 'the hero photo a phone downloads').toMatch(/-(560|1000|1600)x\d+\.webp$/)
  })
})

test.describe('REQ-118: what is below the first screen waits (Q271a)', () => {
  test('REQ-118: photos below it load lazily, and video stills only near view', async ({
    page,
  }) => {
    await open(page, '/')
    const below = await page.evaluate(() =>
      [...document.querySelectorAll('img, video')]
        .filter((el) => !el.closest('.veil, .site-header, .hero'))
        .filter((el) => el.getBoundingClientRect().top >= innerHeight)
        .map((el) => ({
          what:
            el instanceof HTMLImageElement
              ? `photo ${el.alt}`
              : `video ${el.getAttribute('aria-label')}`,
          lazy: el instanceof HTMLImageElement ? el.loading === 'lazy' : !el.hasAttribute('poster'),
        })),
    )
    expect(below.length, 'photos and videos below the first screen').toBeGreaterThan(0)
    expect(below.filter((b) => !b.lazy).map((b) => b.what)).toEqual([])
  })
})
