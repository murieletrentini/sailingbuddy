import type { ReactNode } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Chip } from '../components/Chip'
import { Feedback } from '../components/Feedback'
import { ThemeSwitch } from '../components/ThemeSwitch'
import { Wordmark } from '../components/Wordmark'
import type { DeviceStorage } from '../storage/deviceStorage'
import { ColorPalette } from './ColorPalette'
import styles from './Showcase.module.css'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section} aria-label={title}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  )
}

/**
 * Branding showcase: start page of the skeleton. Moves to a hidden page
 * (e.g. /styleguide) once the first real screen exists.
 */
export function Showcase({ storage }: { storage: DeviceStorage }) {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Wordmark as="h1" />
        <ThemeSwitch storage={storage} />
      </header>

      <Section title="Farben">
        <ColorPalette />
      </Section>

      <Section title="Schrift">
        <div className={styles.stack}>
          <p className={styles.h1}>Titel gross</p>
          <p className={styles.h2}>Titel mittel</p>
          <p className={styles.h3}>Titel klein</p>
          <p className={styles.body}>Fliesstext in Nunito, mindestens 16 Pixel gross und gut lesbar.</p>
          <p className={styles.small}>Kleiner Text für Hinweise.</p>
          <p className={styles.narrow} lang="de-CH">
            Schifffahrtsprüfungsvorbereitung
          </p>
        </div>
      </Section>

      <Section title="Bausteine">
        <div className={styles.stack}>
          <div className={styles.row}>
            <Button>Weiter</Button>
            <Button variant="secondary">Zurück</Button>
          </div>
          <Card>
            <Chip>Beispiel</Chip>
            <h3 className={styles.cardTitle}>Karte</h3>
            <p className={styles.cardText}>Eine Karte fasst zusammengehörige Inhalte zusammen.</p>
          </Card>
          <Feedback variant="correct">Richtig</Feedback>
          <Feedback variant="tryAgain">Nochmals versuchen</Feedback>
        </div>
      </Section>
    </main>
  )
}
