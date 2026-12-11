import { expect, test } from '@playwright/test'

import { open } from './helpers'

/** A date a year from now, written as the form asks: "3 Apr 2027". */
const nextYear = () => {
  const d = new Date()
  d.setFullYear(d.getFullYear() + 1)
  const month = d.toLocaleString('en-GB', { month: 'short' })
  return `${d.getDate()} ${month} ${d.getFullYear()}`
}

test.describe('REQ-101: the enquiry form in a browser', () => {
  test('REQ-101: shows what to fix, then sends', async ({ page }, info) => {
    await open(page, '/')
    const form = page.locator('form:has(.booking-status)')
    await form.scrollIntoViewIfNeeded()
    const status = form.locator('.booking-status')

    await form.locator('button[type="submit"]').click()
    await expect(status).toHaveText(/Please check \d+ fields\./)
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible()

    await form.locator('#e-date').fill(nextYear())
    await form.locator('#e-guests').selectOption({ index: 1 })
    await form.locator('#c-occasion').selectOption({ index: 1 })
    await form.locator('#e-name').fill(`Browser check (${info.project.name})`)
    await form.locator('#e-phone').fill('9526448899')
    await form.locator('button[type="submit"]').click()
    await expect(status).toHaveText('Thank you. Our events team will call you back.')
    await expect(form.locator('[aria-invalid="true"]')).toHaveCount(0)
  })
})

test.describe('REQ-126: the form shakes a field to fix, and ticks when sent (sampler 22, 23)', () => {
  const shakes = (page: import('@playwright/test').Page) =>
    page.evaluate(() => (window as unknown as { shakes?: number }).shakes ?? 0)
  const countShakes = (page: import('@playwright/test').Page) =>
    page.addInitScript(() =>
      addEventListener('animationstart', (e) => {
        if (e.animationName !== 'field-shake') return
        const w = window as unknown as { shakes?: number }
        w.shakes = (w.shakes ?? 0) + 1
      }),
    )

  test('REQ-126: each try shakes the fields to fix; sending pops a tick in', async ({
    page,
  }, info) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await countShakes(page)
    await open(page, '/')
    const form = page.locator('form:has(.booking-status)')
    await form.scrollIntoViewIfNeeded()
    const submit = form.locator('button[type="submit"]')

    await submit.click()
    await expect.poll(() => shakes(page)).toBeGreaterThan(0)
    const first = await shakes(page)
    await submit.click() // still wrong: the same fields shake again
    await expect.poll(() => shakes(page)).toBeGreaterThan(first)
    await expect(form.locator('.sent-tick')).toHaveCount(0)

    await form.locator('#e-date').fill(nextYear())
    await form.locator('#e-guests').selectOption({ index: 1 })
    await form.locator('#c-occasion').selectOption({ index: 1 })
    await form.locator('#e-name').fill(`Motion check (${info.project.name})`)
    await form.locator('#e-phone').fill('9526448899')
    await submit.click()
    await expect(form.locator('.booking-status .sent-tick')).toBeVisible()
    await expect(form.locator('.sent-tick')).toHaveCSS('animation-name', 'tick-pop')
  })

  test('REQ-126: with reduce motion, nothing shakes', async ({ page }) => {
    await countShakes(page)
    await open(page, '/')
    const form = page.locator('form:has(.booking-status)')
    await form.scrollIntoViewIfNeeded()
    await form.locator('button[type="submit"]').click()
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible()
    await page.waitForTimeout(500)
    expect(await shakes(page)).toBe(0)
  })
})
