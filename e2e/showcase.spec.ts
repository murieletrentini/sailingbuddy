import { expect, test } from '@playwright/test'

const colourNames = ['Sea', 'Sea soft', 'Sail', 'Sail soft', 'Background', 'Surface', 'Ink', 'Correct', 'Try again']

test('start page shows wordmark, every colour and the UI samples', async ({ page }) => {
  await page.goto('./')

  await expect(page.getByRole('heading', { level: 1, name: 'Sailingbuddy' })).toBeVisible()
  const palette = page.getByRole('region', { name: 'Farben' })
  for (const name of colourNames) {
    await expect(palette.getByRole('heading', { name, exact: true })).toBeVisible()
  }
  await expect(page.getByText('Schifffahrtsprüfungsvorbereitung')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Weiter' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Zurück' })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'Richtig' })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'Nochmals versuchen' })).toBeVisible()
})

test.describe('with the system in dark mode', () => {
  test.use({ colorScheme: 'dark' })

  test('the first visit follows the system', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('switch', { name: 'Dunkel' })).toBeChecked()
  })
})

test.describe('with the system in light mode', () => {
  test.use({ colorScheme: 'light' })

  test('the switch changes the mode and the choice survives a reload', async ({ page }) => {
    await page.goto('./')
    const toggle = page.getByRole('switch', { name: 'Dunkel' })
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

    await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('region', { name: 'Farben' })).toContainText('#5AA9E6')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('switch', { name: 'Dunkel' })).toBeChecked()
  })
})

test('nothing scrolls sideways', async ({ page }) => {
  await page.goto('./')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
