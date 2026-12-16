import { Showcase } from './showcase/Showcase'
import { deviceStorage } from './storage/browserStorage'

export function App() {
  return <Showcase storage={deviceStorage} />
}
