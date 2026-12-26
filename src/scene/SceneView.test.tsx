import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { Scene } from './scene'
import { SceneView } from './SceneView'

const scene: Scene = {
  alt: 'Ein Motorboot vor dem Ufer.',
  metresPerUnit: 5,
  shore: { y: 90, zones: true },
  marks: [
    { kind: 'plants', at: { x: 20, y: 84 }, label: 'Schilf' },
    { kind: 'sign', sign: 'A.9', at: { x: 70, y: 84 }, plate: 'Ausgenommen Kursschiffe' },
    { kind: 'distance', from: { x: 40, y: 20 }, to: { x: 50, y: 20 }, metres: 50 },
  ],
  boats: [{ id: 'm', kind: 'motor', flag: 'rot', from: { x: 20, y: 20 }, to: { x: 60, y: 20 } }],
}

it('names the zones, marks and distances it draws', () => {
  render(<SceneView scene={scene} still />)
  expect(screen.getByRole('img', { name: scene.alt })).toBeInTheDocument()
  for (const text of ['Innere Uferzone', 'Äussere Uferzone', '150 m', '300 m', 'Schilf', 'Ausgenommen', 'Kursschiffe', '50 m']) {
    expect(screen.getByText(text)).toBeInTheDocument()
  }
})

it('is a still picture when asked, also with a swinging flag', () => {
  const { container, rerender } = render(<SceneView scene={scene} />)
  expect(container.querySelectorAll('animateMotion, animateTransform').length).toBeGreaterThan(0)
  rerender(<SceneView scene={scene} still />)
  expect(container.querySelectorAll('animateMotion, animateTransform')).toHaveLength(0)
})
