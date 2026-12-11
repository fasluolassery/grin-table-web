import { expect, test } from '@playwright/test'

import { expectNoSeriousIssues, open, watchConsole } from './helpers'

test.describe('REQ-101: "page not found" in a browser (REQ-100)', () => {
  test('REQ-101: answers 404 inside the site, its links lead home, and passes the scan', async ({
    page,
    isMobile,
  }) => {
    const errors = watchConsole(page)
    const response = await open(page, '/no-such-page')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
    await expectNoSeriousIssues(page)
    expect(errors).toEqual([])

    if (isMobile) await page.locator('.menu-toggle').click()
    const nav = page.locator(isMobile ? '#mobile-menu' : '.primary-nav')
    const first = nav.locator('a').first()
    await expect(first).toHaveAttribute('href', /^\/#/)
    await first.click()
    await expect(page).toHaveURL(/\/#[a-z-]+$/)
    expect(new URL(page.url()).pathname).toBe('/')
  })
})

test.describe('ADR-0063 step 4: the motion sampler is local only', () => {
  test('ADR-0063: without its switch, the sampler page does not exist', async ({ page }) => {
    const response = await page.goto('/motion-sampler')
    expect(response?.status()).toBe(404)
  })
})
