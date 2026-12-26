import { useEffect, useRef } from 'react'
import { Button } from '../components/Button'
import styles from './ResumeDialog.module.css'

interface ResumeDialogProps {
  title: string
  /** e.g. «Schritt 4 von 7». */
  position: string
  onContinue(): void
  onRestart(): void
  /** ×, Escape or a tap outside. */
  onClose(): void
}

/** Asks whether to go on with a half-finished Lektion or start it again. */
export function ResumeDialog({ title, position, onContinue, onRestart, onClose }: ResumeDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="resume-title"
      aria-describedby="resume-position"
      onCancel={onClose}
      onClick={(e) => {
        // The content fills the dialog, so only the backdrop reports the dialog itself.
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className={styles.content}>
        <h2 id="resume-title" className={styles.title}>
          {title}
        </h2>
        <p id="resume-position" className={styles.position}>
          Du warst bei {position}.
        </p>
        {/* First in the order, so the dialog opens with the focus on it. */}
        <Button onClick={onContinue}>Weiterfahren</Button>
        <Button variant="secondary" onClick={onRestart}>
          Von vorne beginnen
        </Button>
        <button type="button" className={styles.close} aria-label="Zur Seekarte" onClick={onClose}>
          ×
        </button>
      </div>
    </dialog>
  )
}
