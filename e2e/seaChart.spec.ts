import { expect, test, type Page } from '@playwright/test'
import { course } from '../src/content/course.data.ts'
import { allQuestions, findLesson, questionFactIds, routeLessons, type Question } from '../src/content/course.ts'

const first = findLesson(course, '1.1')!
const second = findLesson(course, '1.2')!
const steps = first.steps!.length
const questions = first.questions.length

/** Ticks every right answer of the question, or only a wrong one, and checks. */
async function tickAndCheck(page: Page, question: Question, right: boolean) {
  const ticks = right ? question.answers.filter((a) => a.right) : [question.answers.find((a) => !a.right)!]
  for (const a of ticks) await page.getByRole('checkbox', { name: a.text, exact: true }).check()
  await page.getByRole('button', { name: 'Antwort prüfen' }).click()
}

/** Answers the question on screen, right or wrong, and moves on. */
async function answerQuestion(page: Page, right: boolean) {
  await expect(page.getByText(/· Frage \d+ von/)).toBeVisible()
  const text = await page.getByRole('heading', { level: 1 }).innerText()
  const question = routeLessons(course).flatMap(allQuestions).find((q) => q.text === text)!
  await tickAndCheck(page, question, right)
  await expect(page.getByRole('status')).toHaveText(right ? 'Richtig' : /Nochmals versuchen/)
  await page.getByRole('button', { name: 'Weiter' }).click()
  return question
}

async function readSteps(page: Page) {
  for (let i = 1; i <= steps; i++) {
    await expect(page.getByText(`Schritt ${i} von ${steps}`)).toBeVisible()
    await page.getByRole('button', { name: 'Weiter' }).click()
  }
}

async function finishLesson(page: Page) {
  await page.getByRole('button', { name: 'Weiter' }).click()
  await readSteps(page)
  for (let i = 0; i < questions; i++) await answerQuestion(page, true)
  await expect(page.getByText(`${questions * 3} von ${questions * 3} Punkten beim ersten Versuch`)).toBeVisible()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Fahrregeln' })).toBeVisible()
}

async function jumpDays(page: Page, days: 1 | 3 | 7) {
  await page.goto('./#/dev')
  await page.getByRole('button', { name: days === 1 ? '+1 Tag' : `+${days} Tage` }).click()
  await page.getByRole('link', { name: 'Zur Seekarte' }).click()
}

const buoy = (title: string, state: string) => ({ name: `${title}, ${state}` })

test('the start screen is the Seekarte with the Fahrregeln first', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1, name: 'Sailingbuddy' })).toBeVisible()
  await expect(page.getByText('Kat. D')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Fahrregeln' })).toBeVisible()
  await expect(page.getByRole('button', buoy(first.title, 'nächste Lektion'))).toBeVisible()
  await expect(page.getByRole('button', buoy(second.title, 'gesperrt'))).toBeVisible()
})

test('a locked buoy explains what to do first', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', buoy(second.title, 'gesperrt')).click()
  await expect(page.getByRole('status')).toHaveText('Zuerst Lektion 1.1 abschliessen')
})

test('a lesson shows its Schritte, then a wrong answer comes again until all are right', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await readSteps(page)
  const missed = await answerQuestion(page, false)
  await expect(page.getByText(`Frage 2 von ${questions}`)).toBeVisible()
  for (let i = 1; i < questions; i++) await answerQuestion(page, true)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(missed.text)
  await answerQuestion(page, true)
  // Frage 1.1-q1 has one right answer: a wrong tick and the missed answer cost two points, and the second attempt earns none back
  await expect(page.getByText(`${questions * 3 - 2} von ${questions * 3} Punkten beim ersten Versuch`)).toBeVisible()
  await page.getByRole('button', { name: 'Weiter' }).click()

  await expect(page.getByRole('button', buoy(first.title, 'abgeschlossen'))).toBeVisible()
  await expect(page.getByRole('button', buoy(second.title, 'nächste Lektion'))).toBeVisible()
})

test('the feedback names the source in the book', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await readSteps(page)
  await tickAndCheck(page, first.questions[0], true)
  await expect(page.getByText(/^Quelle im Buch: Ziff\. 419\.1, S\. \d+$/)).toBeVisible()
})

test('an unfinished lesson resumes after a reload', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await readSteps(page)
  await answerQuestion(page, true)
  await page.reload()
  await expect(resumePopup(page)).toContainText(`Du warst bei Frage 2 von ${questions}.`)
  await expect(page.getByRole('button', { name: 'Weiterfahren' })).toBeFocused()
  await page.getByRole('button', { name: 'Weiterfahren' }).click()
  await expect(page.getByText(`· Frage 2 von ${questions}`)).toBeVisible()
  // The points from before the reload still count
  for (let i = 1; i < questions; i++) await answerQuestion(page, true)
  await expect(page.getByText(`${questions * 3} von ${questions * 3} Punkten beim ersten Versuch`)).toBeVisible()
})

const resumePopup = (page: Page) => page.getByRole('dialog', { name: first.title })
const firstBuoy = (page: Page) => page.getByRole('button', buoy(first.title, 'nächste Lektion'))
const toChart = (page: Page) => page.getByRole('button', { name: 'Zur Seekarte' }).click()

test('a Lektion left during its Schritte asks and goes on at the same Schritt', async ({ page }) => {
  await page.goto('./')
  await firstBuoy(page).click()
  await toChart(page)
  // Not past the first Schritt: nothing to go on with
  await firstBuoy(page).click()
  await expect(page.getByText(`Schritt 1 von ${steps}`)).toBeVisible()
  await expect(resumePopup(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText(`Schritt 2 von ${steps}`)).toBeVisible()
  await expect(resumePopup(page)).toHaveCount(0)
  await toChart(page)

  for (const open of [() => firstBuoy(page).click(), () => page.getByRole('button', { name: 'Weiter', exact: true }).click()]) {
    await open()
    await expect(resumePopup(page)).toContainText(`Du warst bei Schritt 2 von ${steps}.`)
    await page.getByRole('button', { name: 'Weiterfahren' }).click()
    await expect(page.getByText(`· Schritt 2 von ${steps}`)).toBeVisible()
    await toChart(page)
  }
})

test('closing the popup goes to the Seekarte and keeps the place', async ({ page }) => {
  await page.goto('./')
  await firstBuoy(page).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await toChart(page)
  const ways = [
    () => toChart(page),
    () => page.keyboard.press('Escape'),
    () => page.mouse.click(5, 5),
    () => page.goBack(),
  ]
  for (const close of ways) {
    await firstBuoy(page).click()
    await expect(resumePopup(page)).toContainText(`Du warst bei Schritt 2 von ${steps}.`)
    // A tap on the popup itself does not close it
    await page.getByText(`Du warst bei Schritt 2 von ${steps}.`).click()
    await expect(resumePopup(page)).toBeVisible()
    await close()
    await expect(resumePopup(page)).toHaveCount(0)
    await expect(page).toHaveURL(/#\/$/)
  }
})

test('starting again forgets the old place at once', async ({ page }) => {
  await page.goto('./')
  await firstBuoy(page).click()
  await readSteps(page)
  await answerQuestion(page, false)
  await toChart(page)
  await firstBuoy(page).click()
  await expect(resumePopup(page)).toContainText(`Du warst bei Frage 2 von ${questions}.`)
  await page.getByRole('button', { name: 'Von vorne beginnen' }).click()
  await expect(page.getByText(`Schritt 1 von ${steps}`)).toBeVisible()
  await toChart(page)

  await firstBuoy(page).click()
  await expect(resumePopup(page)).toHaveCount(0)
  await readSteps(page)
  // The mistake of the first run costs no points any more
  for (let i = 0; i < questions; i++) await answerQuestion(page, true)
  await expect(page.getByText(`${questions * 3} von ${questions * 3} Punkten beim ersten Versuch`)).toBeVisible()
  await page.getByRole('button', { name: 'Weiter' }).click()

  // An Übung is never asked about
  await page.getByRole('button', buoy(first.title, 'abgeschlossen')).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText(`Schritt 2 von ${steps}`)).toBeVisible()
  await toChart(page)
  await page.getByRole('button', buoy(first.title, 'abgeschlossen')).click()
  await expect(page.getByText(`Schritt 1 von ${steps}`)).toBeVisible()
  await expect(resumePopup(page)).toHaveCount(0)
})

test('a Lektion closed right after its last answer opens on its end screen without asking', async ({ page }) => {
  await page.goto('./')
  await firstBuoy(page).click()
  await readSteps(page)
  for (let i = 1; i < questions; i++) await answerQuestion(page, true)
  await tickAndCheck(page, first.questions[questions - 1], true)
  await toChart(page)
  await firstBuoy(page).click()
  await expect(page.getByRole('heading', { name: 'Lektion geschafft' })).toBeVisible()
  await expect(resumePopup(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByRole('button', buoy(first.title, 'abgeschlossen'))).toBeVisible()
})

test('a lesson counts as finished even if the app is closed on its end screen', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await readSteps(page)
  for (let i = 0; i < questions; i++) await answerQuestion(page, true)
  await expect(page.getByRole('heading', { name: 'Lektion geschafft' })).toBeVisible()
  await page.goto('./#/')
  await page.reload()
  await expect(page.getByRole('button', buoy(first.title, 'abgeschlossen'))).toBeVisible()
})

/** Answers the rest of a Wiederholung right; returns how many Fragen that took. */
async function finishReview(page: Page) {
  const end = page.getByRole('heading', { name: 'Wiederholung geschafft' })
  let answered = 0
  for (; !(await end.isVisible()); answered++) await answerQuestion(page, true)
  return answered
}

const banner = (page: Page) => page.getByRole('button', { name: /\d+ Fragen? zum Wiederholen$/ })

test('the time jump brings the review, and a mistake shows its Schritt and brings only its Fakt back the next day', async ({ page }) => {
  await page.goto('./')
  await finishLesson(page)
  await expect(banner(page)).toHaveCount(0)

  await jumpDays(page, 1)
  await expect(page.getByRole('button', buoy(first.title, 'zum Wiederholen'))).toBeVisible()
  await banner(page).click()
  await expect(page.getByText(/^Wiederholung · Frage 1 von/)).toBeVisible()
  await answerQuestion(page, false)
  await expect(page.getByText('Nochmals nachlesen')).toBeVisible()
  // The reworded Fragen come first; 1.1-w1 tests the choice of speed, taught in the first Schritt
  await expect(page.getByText(first.steps![0].text)).toBeVisible()
  await page.getByRole('button', { name: 'Weiter' }).click()

  // Closing the app in between keeps the place, and the missed Frage still returns
  await answerQuestion(page, true)
  await page.goto('./#/')
  await page.reload()
  await banner(page).click()
  await expect(page.getByText(/· Frage 3 von/)).toBeVisible()
  await finishReview(page)
  await expect(page.getByText('Für heute ist nichts mehr zu wiederholen.')).toBeVisible()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(banner(page)).toHaveCount(0)

  // Only the misjudged Fakt is back in Runde 1; the others wait three days
  await jumpDays(page, 1)
  await expect(page.getByRole('button', { name: '1 Frage zum Wiederholen' })).toBeVisible()
})

test('three passed rounds make a lesson sicher', async ({ page }) => {
  await page.goto('./')
  await finishLesson(page)
  for (const days of [1, 3, 7] as const) {
    await jumpDays(page, days)
    await banner(page).click()
    await finishReview(page)
    await page.getByRole('button', { name: 'Weiter' }).click()
  }
  await expect(page.getByRole('button', buoy(first.title, 'sicher'))).toBeVisible()
})

test('progress saved by an older version starts afresh', async ({ page }) => {
  await page.goto('./')
  await page.evaluate((id) => {
    localStorage.clear()
    localStorage.setItem('sailingbuddy.progress', JSON.stringify({ '1.1': { sicher: true } }))
    localStorage.setItem('sailingbuddy.progress.v2', JSON.stringify({ finished: ['1.1'], facts: { 'vortritt.419-4.a': { round: 1, due: '2026-01-01' } }, shown: {} }))
    localStorage.setItem('sailingbuddy.lessonRun', JSON.stringify({ lessonId: id, queue: ['1.1-q2'], answered: 1, hadWrong: false, step: 7 }))
  }, first.id)
  await page.reload()
  await expect(page.getByRole('button', buoy(first.title, 'nächste Lektion'))).toBeVisible()
  await expect(banner(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.getByText(first.steps![0].text)).toBeVisible()
})

test('a long absence comes back in portions of 10', async ({ page }) => {
  const lessons = course.chapters[0].lessons
  const taught = [...new Set(lessons.flatMap(allQuestions).flatMap(questionFactIds))]
  await page.goto('./')
  await page.evaluate(
    ([finished, facts]) => {
      localStorage.clear()
      const due = Object.fromEntries(facts.map((id) => [id, { round: 2, due: '2026-01-01' }]))
      localStorage.setItem('sailingbuddy.progress.v3', JSON.stringify({ finished, facts: due, shown: {} }))
    },
    [lessons.map((l) => l.id), taught],
  )
  await page.reload()
  await page.getByRole('button', { name: '10 Fragen zum Wiederholen' }).click()
  expect(await finishReview(page)).toBe(10)
  await expect(page.getByText(/^Heute sind noch \d+ Fragen fällig\.$/)).toBeVisible()
  await page.getByRole('button', { name: 'Weitere Fragen' }).click()
  expect(await finishReview(page)).toBe(10)
})

test('progress can be reset on the developer page', async ({ page }) => {
  await page.goto('./')
  await finishLesson(page)
  await page.goto('./#/dev')
  await page.getByRole('button', { name: 'Fortschritt löschen' }).click()
  await page.getByRole('button', { name: 'Ja, löschen' }).click()
  await page.getByRole('link', { name: 'Zur Seekarte' }).click()
  await expect(page.getByRole('button', buoy(first.title, 'nächste Lektion'))).toBeVisible()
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

test('every Boje of a long Kapitel can be tapped on its own', async ({ page }) => {
  await page.goto('./')
  const lessons = course.chapters[0].lessons
  expect(lessons.length).toBeGreaterThanOrEqual(12)
  const chart = (await page.getByTestId('chart').boundingBox())!
  const boxes = []
  for (const l of lessons) {
    const box = (await page.getByRole('button', { name: `${l.title}, ` }).boundingBox({ timeout: 2000 }))!
    expect(box.width, l.id).toBeGreaterThanOrEqual(44)
    expect(box.height, l.id).toBeGreaterThanOrEqual(44)
    expect(box.x, l.id).toBeGreaterThanOrEqual(chart.x)
    expect(box.y, l.id).toBeGreaterThanOrEqual(chart.y)
    expect(box.x + box.width, l.id).toBeLessThanOrEqual(chart.x + chart.width)
    expect(box.y + box.height, l.id).toBeLessThanOrEqual(chart.y + chart.height)
    boxes.push({ id: l.id, ...box })
  }
  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1)) {
      const apart = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y
      expect(apart, `${a.id} and ${b.id}`).toBe(true)
    }
  }
})

test('nothing scrolls sideways', async ({ page }) => {
  await page.goto('./')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
