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
