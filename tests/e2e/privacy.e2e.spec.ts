import { expect, test } from '@playwright/test'

import { expectNoSeriousIssues, open, watchConsole } from './helpers'

test.describe('REQ-102: the privacy page in a browser', () => {
  test('REQ-102: the footer links to it; it opens, reads in order and passes the scan', async ({
    page,
  }) => {
    const errors = watchConsole(page)
    await open(page, '/')
    const link = page.locator('footer').getByRole('link', { name: 'Privacy' })
    await expect(link).toHaveAttribute('href', '/privacy')
    await link.click()
    await expect(page).toHaveURL(/\/privacy$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy')
    await expect(page.locator('main h2').first()).toHaveText('What we collect')
    await expectNoSeriousIssues(page)
    expect(errors).toEqual([])
  })
})
