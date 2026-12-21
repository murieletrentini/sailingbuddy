import type { Course, Question } from '../../src/content/course.ts'
import type { WeightedExamRow } from '../../src/content/examPlan.ts'
import type { Fact } from '../../src/content/facts/fact.ts'

export interface ContentCheck {
  /** Broken traceability or coverage: the content checks fail. */
  problems: string[]
  /** Open Prüfungsraster rows still without enough content: reported, not failing. */
  gaps: string[]
}

/** Fragen a row needs: at least 3, or 3 times its expected exam questions. */
export const minQuestions = (row: WeightedExamRow) => Math.max(3, Math.ceil(3 * row.expectedQuestions - 1e-9))

/** Traceability (Schritt and Frage → Fakt → book page) and coverage (Fakten and Prüfungsraster rows). */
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
    }
  }

  const lessons = course.chapters.filter((c) => !c.placeholder).flatMap((c) => c.lessons)
  const questions: Question[] = lessons.flatMap((l) => l.questions)

  for (const lesson of lessons) for (const step of lesson.steps ?? []) cite(`Schritt ${step.id} (Lektion ${lesson.id})`, step.factIds)

  for (const q of questions) {
    cite(`Frage ${q.id}`, q.factIds)
    if (!q.examRow || !rowIds.has(q.examRow)) problems.push(`Frage ${q.id} names unknown Prüfungsraster row ${q.examRow ?? '(none)'}`)
    q.answers.forEach((_, i) => {
      if (i === q.correct) return
      const confused = q.confusedWith?.[i]
      if (!confused) problems.push(`Frage ${q.id}: wrong answer ${i + 1} names no Fakt it is confused with`)
      else if (!byId.has(confused)) problems.push(`Frage ${q.id}: wrong answer ${i + 1} names unknown Fakt ${confused}`)
    })
  }

  for (const f of facts) {
    if (!f.source.book.ziffer || !(f.source.book.page > 0)) problems.push(`Fakt ${f.id} has no book page`)
    if (!f.source.bsv.art) problems.push(`Fakt ${f.id} has no BSV article`)
  }

  const tested = new Set(questions.flatMap((q) => q.factIds ?? []))
  for (const f of facts) if (f.status === 'verified' && !tested.has(f.id)) problems.push(`Fakt ${f.id} is not tested by any Frage`)

  const gaps: string[] = []
  for (const row of rows) {
    const inRow = questions.filter((q) => q.examRow === row.id)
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
