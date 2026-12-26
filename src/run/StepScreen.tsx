import { Button } from '../components/Button'
import type { Step } from '../content/course'
import { SceneView } from '../scene/SceneView'
import { SignalBars } from '../sound/SignalBars'
import styles from './QuestionScreen.module.css'

interface StepScreenProps {
  heading: string
  step: Step
  /** e.g. «Schritt 2 von 4», or «Nochmals nachlesen» after a wrong answer. */
  position: string
  onContinue(): void
  onClose(): void
}

/** One Schritt: a short explanation, often with a Szene, before the Fragen. */
export function StepScreen({ heading, step, position, onContinue, onClose }: StepScreenProps) {
  return (
    <main className={styles.page}>
      <div className={styles.top}>
        <button type="button" className={styles.close} aria-label="Zur Seekarte" onClick={onClose}>
          ×
        </button>
      </div>
      <p className={styles.meta}>
        {heading} · {position}
      </p>
      {step.scene && <SceneView key={step.id} scene={step.scene} />}
      {step.sound && <SignalBars key={`${step.id}-sound`} signal={step.sound} />}
      <p className={styles.stepText}>{step.text}</p>
      <div className={styles.after}>
        <Button onClick={onContinue}>Weiter</Button>
      </div>
    </main>
  )
}
