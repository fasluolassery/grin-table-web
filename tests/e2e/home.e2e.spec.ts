import { expect, test } from '@playwright/test'

import { expectNoSeriousIssues, open, watchConsole } from './helpers'

test.describe('REQ-101: the home page in a browser', () => {
  test('REQ-101: loads with no console errors and no serious accessibility issues', async ({
    page,
  }) => {
    const errors = watchConsole(page)
    const response = await open(page, '/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expectNoSeriousIssues(page)
    expect(errors).toEqual([])
  })

  test('REQ-116: the hero heading is visible from the first paint, so it never delays LCP', async ({
    page,
  }) => {
    // The checks run with reduce motion, which shows everything at once; this needs the entrance.
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await open(page, '/')
    // As before the page's script runs: the entrance has not started.
    await page.evaluate(() => document.documentElement.classList.remove('is-loaded'))
    await expect(page.locator('#hero-title')).toHaveCSS('opacity', '1')
  })

  test('REQ-119: the skip link is hidden until focused, then slides into view (Q275a)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'a keyboard check')
    await open(page, '/')
    const skip = page.locator('.skip-link')
    await expect(skip).not.toBeInViewport()
    await page.keyboard.press('Tab')
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport({ ratio: 1 })
  })

  test('REQ-101: the carousel moves: buttons on a laptop, a swipe on a phone', async ({
    page,
    isMobile,
  }) => {
    await open(page, '/')
    const carousel = page.locator('#dishes [role="region"]')
    await carousel.scrollIntoViewIfNeeded()
    const where = carousel.locator('[aria-live="polite"]')
    await expect(where).toHaveText(/1 of 4/)
    if (isMobile) {
      // Phones have no buttons; a swipe scrolls the track one photo along.
      const track = carousel.locator('.rv-track')
      await track.evaluate((t) => t.scrollBy({ left: t.clientWidth * 0.8 }))
      await expect(where).toHaveText(/2 of 4/)
      return
    }
    const next = carousel.getByRole('button', { name: /^Next/ })
    const previous = carousel.getByRole('button', { name: /^Previous/ })
    await expect(previous).toHaveAttribute('aria-disabled', 'true')
    await next.click()
    await expect(where).toHaveText(/2 of 4/)
    await previous.click()
    await expect(where).toHaveText(/1 of 4/)
  })
})

test.describe('REQ-101: the phone menu', () => {
  test.skip(({ isMobile }) => !isMobile, 'The menu button shows on phones only.')

  test('REQ-101: opens and closes, keeps focus inside, and passes the scan', async ({ page }) => {
    await open(page, '/')
    const toggle = page.locator('.menu-toggle')
    const menu = page.locator('#mobile-menu')
    await toggle.click()
    await expect(menu).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    // Tab past the last item comes back round to the first, not out of the menu.
    const items = menu.locator('a, button')
    const count = await items.count()
    for (let i = 0; i < count + 2; i++) await page.keyboard.press('Tab')
    expect(await menu.evaluate((m) => m.contains(document.activeElement))).toBe(true)
    await expectNoSeriousIssues(page, '#mobile-menu')
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(toggle).toBeFocused()
  })
})

test.describe('REQ-121: the header hides going down, returns going up (sampler 24)', () => {
  test('REQ-121: hides on the way down, back on the way up, held by keyboard focus', async ({
    page,
    isMobile,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await open(page, '/')
    const header = page.locator('.site-header')
    const scrollTo = async (y: number) => {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
      await page.waitForTimeout(100)
    }
    await expect(header).not.toHaveClass(/is-hidden/)
    await scrollTo(600)
    await expect(header).toHaveClass(/is-hidden/)
    await scrollTo(500)
    await expect(header).not.toHaveClass(/is-hidden/)

    if (isMobile) {
      // An open menu keeps the header in place, whichever way the page moves.
      await page.locator('.menu-toggle').click()
      await expect(header).not.toHaveClass(/is-hidden/)
      await page.keyboard.press('Escape')
    } else {
      // A keyboard user in the header keeps it in view.
      await page.locator('.primary-nav a').first().focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await scrollTo(900)
      await expect(header).not.toHaveClass(/is-hidden/)
    }
  })
})

test.describe('REQ-122: sections enter as the visitor reaches them (sampler 4 and 2)', () => {
  test('REQ-122: below the first screen they wait, then rise in; the first screen never waits', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await open(page, '/')
    const parts = page.locator('[data-lines], [data-cards]')
    await expect(parts.first()).toBeAttached()
    const waiting = page.locator('.enter-wait')
    await expect(waiting.first()).toBeAttached()

    // Nothing that starts in the first screen is held back.
    const heldInView = await page.evaluate(() =>
      [...document.querySelectorAll('.enter-wait')].some(
        (el) => el.getBoundingClientRect().top <= innerHeight,
      ),
    )
    expect(heldInView).toBe(false)

    const part = waiting.first()
    await expect(part.locator('> *').first()).toHaveCSS('opacity', '0')
    await part.scrollIntoViewIfNeeded()
    await expect(part).toHaveClass(/is-shown/)
    await expect(part.locator('> *').last()).toHaveCSS('opacity', '1', { timeout: 3000 })
  })

  test('REQ-122: with reduce motion, nothing waits', async ({ page }) => {
    await open(page, '/')
    await expect(page.locator('[data-lines]').first()).toBeAttached()
    await expect(page.locator('.enter-wait')).toHaveCount(0)
  })
})

test.describe('REQ-123: the menu closing, and page changes (sampler 7 and 10)', () => {
  test('REQ-123: the phone menu slides up and fades as it closes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The menu button shows on phones only.')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await open(page, '/')
    const menu = page.locator('#mobile-menu')
    await page.locator('.menu-toggle').click()
    await expect(menu).toBeVisible()
    await expect(menu).toHaveCSS('opacity', '1')
    await page.locator('.menu-toggle').click()
    // Once marked closed it is still drawn for a moment, on its way out; then it is gone.
    await expect(menu).toHaveAttribute('hidden', '')
    const closing = await menu.evaluate(
      (el) =>
        new Promise<{ display: string; opacity: number; transform: string }>((done) =>
          setTimeout(() => {
            const s = getComputedStyle(el)
            done({ display: s.display, opacity: Number(s.opacity), transform: s.transform })
          }, 60),
        ),
    )
    expect(closing.display).not.toBe('none')
    expect(closing.opacity).toBeLessThan(1)
    expect(closing.transform).not.toBe('none')
    await expect(menu).toBeHidden()
  })

  test('REQ-123: moving to another page cross-fades; not with reduce motion', async ({ page }) => {
    const crossFaded = async () => {
      await page.addInitScript(() =>
        addEventListener('pagereveal', (e) => {
          ;(window as unknown as { crossFaded: boolean }).crossFaded = Boolean(
            (e as Event & { viewTransition?: unknown }).viewTransition,
          )
        }),
      )
      await open(page, '/')
      await page.locator('footer').getByRole('link', { name: 'Privacy' }).click()
      await expect(page).toHaveURL(/\/privacy$/)
      return page.evaluate(() => (window as unknown as { crossFaded?: boolean }).crossFaded)
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    expect(await crossFaded()).toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(await crossFaded()).toBe(false)
  })
})

test.describe('REQ-124: hover and press (sampler 12, 16, 18)', () => {
  test('REQ-124: outline buttons fill from the left, cards lift, a press shrinks', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Hover is for a mouse; the press is checked on a laptop too.')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await open(page, '/')
    const transformOf = (selector: string, pseudo?: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el, p) => getComputedStyle(el, p).transform, pseudo)

    // 12: the fill sits behind the label, folded to nothing, and opens out on hover.
    const outline = page.locator('.btn-outline').first()
    await expect(outline).toBeVisible()
    expect(await transformOf('.btn-outline', '::before')).toBe('matrix(0, 0, 0, 1, 0, 0)')
    await outline.hover()
    await expect.poll(() => transformOf('.btn-outline', '::before')).toBe('none')

    // 16: a photo card lifts 4 px, with a shadow.
    const card = page.locator('.rv-card.cx-slide').first()
    await card.scrollIntoViewIfNeeded()
    await expect(card).toHaveCSS('opacity', '1')
    await card.hover()
    await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -4)')
    await expect(card).not.toHaveCSS('box-shadow', 'none')

    // 18: a pressed button shrinks to 97%.
    // Back at the top, where the header (and its outline button) shows again (REQ-121).
    await page.mouse.move(0, 0)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await expect(page.locator('.site-header')).not.toHaveClass(/is-hidden/)
    await outline.hover()
    await page.mouse.down()
    await expect(outline).toHaveCSS('transform', 'matrix(0.97, 0, 0, 0.97, 0, 0)')
    await page.mouse.up()
  })
})

test.describe("REQ-125: the carousel's front card (sampler 26)", () => {
  test.skip(({ isMobile }) => !isMobile, 'Phones only: laptops show three photos side by side.')

  test('REQ-125: the photo in front is full size, the others smaller; swiping moves it', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await open(page, '/')
    const track = page.locator('#dishes .rv-track')
    await track.scrollIntoViewIfNeeded()
    const slides = track.locator('> .cx-slide')
    await expect(slides.nth(0)).toHaveAttribute('data-front', '')
    await expect(slides.nth(0)).toHaveCSS('scale', 'none')
    await expect(slides.nth(1)).toHaveCSS('scale', '0.94')

    await track.evaluate((t) => t.scrollBy({ left: t.clientWidth * 0.8 }))
    await expect(slides.nth(1)).toHaveAttribute('data-front', '')
    await expect(slides.nth(1)).toHaveCSS('scale', 'none')
    await expect(slides.nth(0)).toHaveCSS('scale', '0.94')
  })

  test('REQ-125: with reduce motion, every photo stays full size', async ({ page }) => {
    await open(page, '/')
    const track = page.locator('#dishes .rv-track')
    await expect(track).toHaveAttribute('data-fronted', '')
    await expect(track.locator('> .cx-slide').nth(1)).toHaveCSS('scale', 'none')
  })
})
