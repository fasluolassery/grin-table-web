import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/** REQ-101: console errors on a page, collected from the moment it opens. */
export function watchConsole(page: Page) {
  const errors: string[] = []
  page.on('console', (m) => {
    // A 404 or 500 page reports its own status as a failed load; that is the point of it.
    if (m.type() === 'error' && !/status of (404|500)/.test(m.text())) errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

/** REQ-101 (Q241a): an axe scan; any serious or critical issue fails. */
export async function expectNoSeriousIssues(page: Page, include?: string) {
  const builder = new AxeBuilder({ page })
  const { violations } = await (include ? builder.include(include) : builder).analyze()
  const serious = violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.help}, at ${v.nodes.map((n) => n.target).join(' | ')}`)
  expect(serious, serious.join('\n')).toEqual([])
}

/** A page once it has finished loading (motion is reduced in the config, so no veil). */
export async function open(page: Page, path: string) {
  const response = await page.goto(path)
  await page.waitForLoadState('networkidle')
  return response
}
