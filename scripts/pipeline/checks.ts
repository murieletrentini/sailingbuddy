import { allQuestions, questionFactIds, type Course, type Question } from '../../src/content/course.ts'
import type { WeightedExamRow } from '../../src/content/examPlan.ts'
import type { Fact } from '../../src/content/facts/fact.ts'

export interface ContentCheck {
  /** Broken traceability or coverage: the content checks fail. */
  problems: string[]
  /** Open Prüfungsraster rows still without enough content: reported, not failing. */
  gaps: string[]
}

/** Lakes with their own rules: a Fakt names them at the start of an `except` entry. */
const LAKES = ['Bodensee', 'Genfersee']

/** Fragen a row needs: at least 3, or 3 times its expected exam questions. */
export const minQuestions = (row: WeightedExamRow) => Math.max(3, Math.ceil(3 * row.expectedQuestions - 1e-9))

/** Traceability (Schritt and answer → Fakt → book page) and coverage (Fakten and Prüfungsraster rows). */
export function checkContent({ course, facts, rows }: { course: Course; facts: Fact[]; rows: WeightedExamRow[] }): ContentCheck {
  const problems: string[] = []
  const byId = new Map(facts.map((f) => [f.id, f]))
  const rowIds = new Set(rows.map((r) => r.id))

  function cite(owner: string, ids: string[] | undefined) {
    if (!ids || ids.length === 0) return problems.push(`${owner} cites no Fakt`)
    for (const id of ids) {
      const f = byId.get(id)
      if (!f) problems.push(`${owner} cites unknown Fakt ${id}`)
      else if (f.status !== 'verified') problems.push(`${owner} cites Fakt ${id}, which is not verified`)
      else if (f.notTaught) problems.push(`${owner} cites Fakt ${id}, which is not taught`)
    }
  }

  const lessons = course.chapters.filter((c) => !c.placeholder).flatMap((c) => c.lessons)
  const questions: Question[] = lessons.flatMap(allQuestions)

  for (const lesson of lessons) for (const step of lesson.steps ?? []) cite(`Schritt ${step.id} (Lektion ${lesson.id})`, step.factIds)

  const taught = new Set<string>()
  for (const lesson of lessons) {
    for (const step of lesson.steps ?? []) for (const id of step.factIds) taught.add(id)
    for (const q of allQuestions(lesson)) {
      for (const id of questionFactIds(q)) {
        if (byId.has(id) && !taught.has(id)) problems.push(`Frage ${q.id} needs Fakt ${id}, which Lektion ${lesson.id} or an earlier one does not teach`)
        for (const lake of LAKES) {
          const excepted = byId.get(id)?.except?.some((e) => e.startsWith(lake))
          if (excepted && !q.text.includes(lake)) problems.push(`Frage ${q.id} relies on Fakt ${id} but does not name the exception for the ${lake}`)
        }
      }
    }
  }

  for (const q of questions) {
    const right = q.answers.filter((a) => a.right).length
    if (q.answers.length !== 3) problems.push(`Frage ${q.id} has ${q.answers.length} answers, needs 3`)
    if (right < 1 || right > 2) problems.push(`Frage ${q.id} has ${right} right answers, needs 1 or 2`)
    if (!q.examRow || !rowIds.has(q.examRow)) problems.push(`Frage ${q.id} names unknown Prüfungsraster row ${q.examRow ?? '(none)'}`)
    q.answers.forEach((a, i) => {
      cite(`Frage ${q.id} answer ${i + 1}`, a.factIds)
      if (a.right) return
      if (!a.confusedWith) problems.push(`Frage ${q.id}: wrong answer ${i + 1} names no Fakt it is confused with`)
      else if (!byId.has(a.confusedWith)) problems.push(`Frage ${q.id}: wrong answer ${i + 1} names unknown Fakt ${a.confusedWith}`)
      else if (byId.get(a.confusedWith)!.notTaught) problems.push(`Frage ${q.id}: wrong answer ${i + 1} is confused with Fakt ${a.confusedWith}, which is not taught`)
    })
  }

  for (const f of facts) {
    if (!f.source.book.ziffer || !(f.source.book.page > 0)) problems.push(`Fakt ${f.id} has no book page`)
    if (!f.source.bsv.art) problems.push(`Fakt ${f.id} has no BSV article`)
  }

  const inLesson = new Set(lessons.flatMap((l) => l.questions).flatMap(questionFactIds))
  const inReview = new Set(lessons.flatMap((l) => l.reviewQuestions ?? []).flatMap(questionFactIds))
  for (const f of facts) {
    if (f.status !== 'verified' || f.notTaught) continue
    if (!inLesson.has(f.id)) problems.push(`Fakt ${f.id} is not tested by any Frage of a Lektion`)
    if (!inReview.has(f.id)) problems.push(`Fakt ${f.id} has no Frage for Wiederholungen`)
  }

  const gaps: string[] = []
  for (const row of rows) {
    // Reworded Fragen test the same Fakten again, so they do not add to the coverage.
    const inRow = lessons.flatMap((l) => l.questions).filter((q) => q.examRow === row.id)
    const need = minQuestions(row)
    if (row.status === 'open') {
      if (inRow.length < need) gaps.push(`Row ${row.id} is open: ${inRow.length} Fragen of at least ${need}`)
      continue
    }
    if (!lessons.some((l) => l.questions.some((q) => q.examRow === row.id))) problems.push(`Row ${row.id} has no Lektion`)
    if (inRow.length < need) problems.push(`Row ${row.id} has ${inRow.length} Fragen, needs at least ${need}`)
  }

  return { problems, gaps }
}
