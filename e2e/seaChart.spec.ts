import { expect, test, type Page } from '@playwright/test'
import { findLesson } from '../src/content/course.ts'
import { placeholderCourse } from '../src/content/placeholderCourse.ts'

/** Answers the question on screen, right or wrong, and moves on. */
async function answerQuestion(page: Page, lessonId: string, right: boolean) {
  await expect(page.getByRole('button', { name: 'Antwort A', exact: true })).toBeEnabled()
  const text = await page.getByRole('heading', { level: 1, name: /^Platzhalterfrage/ }).innerText()
  const question = findLesson(placeholderCourse, lessonId)!.questions.find((q) => q.text === text)!
  const index = right ? question.correct : (question.correct + 1) % question.answers.length
  await page.getByRole('button', { name: question.answers[index], exact: true }).click()
  await expect(page.getByRole('status')).toHaveText(right ? 'Richtig' : /Nochmals versuchen/)
  await page.getByRole('button', { name: 'Weiter' }).click()
}

async function finishLesson(page: Page, lessonId: string) {
  await page.getByRole('button', { name: 'Weiter' }).click()
  for (let i = 0; i < 3; i++) await answerQuestion(page, lessonId, true)
  await expect(page.getByRole('heading', { level: 2, name: /^Kapitel/ })).toBeVisible()
}

async function jumpDays(page: Page, days: 1 | 3 | 7) {
  await page.goto('./#/dev')
  await page.getByRole('button', { name: days === 1 ? '+1 Tag' : `+${days} Tage` }).click()
  await page.getByRole('link', { name: 'Zur Seekarte' }).click()
}

test('the start screen is the Seekarte with the first lesson open', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1, name: 'Sailingbuddy' })).toBeVisible()
  await expect(page.getByText('Kat. D')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Kapitel 1' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lektion 1.1, nächste Lektion' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lektion 1.2, gesperrt' })).toBeVisible()
})

test('a locked buoy explains what to do first', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Lektion 1.2, gesperrt' }).click()
  await expect(page.getByRole('status')).toHaveText('Zuerst Lektion 1.1 abschliessen')
})

test('a wrong answer comes again until the lesson is all right', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await answerQuestion(page, '1.1', false)
  await expect(page.getByText('Frage 2 von 3')).toBeVisible()
  await answerQuestion(page, '1.1', true)
  await answerQuestion(page, '1.1', true)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Platzhalterfrage 1 zu Lektion 1.1')
  await answerQuestion(page, '1.1', true)

  await expect(page.getByRole('button', { name: 'Lektion 1.1, abgeschlossen' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lektion 1.2, nächste Lektion' })).toBeVisible()
})

test('an unfinished lesson resumes after a reload', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await answerQuestion(page, '1.1', true)
  await page.reload()
  await expect(page.getByText('Frage 2 von 3')).toBeVisible()
})

test('the time jump brings the review, and a wrong answer sends it back to round 1', async ({ page }) => {
  await page.goto('./')
  await finishLesson(page, '1.1')
  await expect(page.getByRole('button', { name: /zum Wiederholen$/ })).toHaveCount(0)

  await jumpDays(page, 1)
  await expect(page.getByRole('button', { name: 'Lektion 1.1, zum Wiederholen' })).toBeVisible()
  await page.getByRole('button', { name: '1 Lektion zum Wiederholen' }).click()
  await answerQuestion(page, '1.1', false)
  for (let i = 0; i < 3; i++) await answerQuestion(page, '1.1', true)
  await expect(page.getByRole('heading', { name: 'Lektion 1.1 wiederholt' })).toBeVisible()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByRole('button', { name: /zum Wiederholen$/ })).toHaveCount(0)

  await jumpDays(page, 1)
  await expect(page.getByRole('button', { name: '1 Lektion zum Wiederholen' })).toBeVisible()
})

test('three passed rounds make a lesson sicher', async ({ page }) => {
  await page.goto('./')
  await finishLesson(page, '1.1')
  for (const days of [1, 3, 7] as const) {
    await jumpDays(page, days)
    await page.getByRole('button', { name: '1 Lektion zum Wiederholen' }).click()
    for (let i = 0; i < 3; i++) await answerQuestion(page, '1.1', true)
    await page.getByRole('button', { name: 'Weiter' }).click()
  }
  await expect(page.getByRole('button', { name: 'Lektion 1.1, sicher' })).toBeVisible()
})

test('progress can be reset on the developer page', async ({ page }) => {
  await page.goto('./')
  await finishLesson(page, '1.1')
  await page.goto('./#/dev')
  await page.getByRole('button', { name: 'Fortschritt löschen' }).click()
  await page.getByRole('button', { name: 'Ja, löschen' }).click()
  await page.getByRole('link', { name: 'Zur Seekarte' }).click()
  await expect(page.getByRole('button', { name: 'Lektion 1.1, nächste Lektion' })).toBeVisible()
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
    await page.getByRole('switch', { name: 'Dunkel' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })
})

test('nothing scrolls sideways', async ({ page }) => {
  await page.goto('./')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
