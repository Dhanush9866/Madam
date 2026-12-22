export type CelebrationKind = 'enter' | 'wish' | 'letter' | 'firework' | 'heart'

export interface CelebrationEvent {
  id: number
  kind: CelebrationKind
  /** Normalized screen coords [-1, 1] for targeting burst origin */
  nx: number
  ny: number
}

type Listener = (event: CelebrationEvent) => void

const listeners = new Set<Listener>()
let nextId = 1

/**
 * Subscribe to 3D celebration burst events triggered across the page.
 */
export function subscribeCelebrations(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Trigger a 3D particle/heart burst in the background universe canvas.
 */
export function emitCelebration(
  kind: CelebrationKind = 'firework',
  clientX?: number,
  clientY?: number,
): void {
  const w = typeof window !== 'undefined' ? window.innerWidth || 1 : 1
  const h = typeof window !== 'undefined' ? window.innerHeight || 1 : 1

  const nx =
    typeof clientX === 'number' ? Math.max(-0.9, Math.min(0.9, (clientX / w) * 2 - 1)) : 0
  const ny =
    typeof clientY === 'number' ? Math.max(-0.8, Math.min(0.8, -((clientY / h) * 2 - 1))) : 0.1

  const evt: CelebrationEvent = { id: nextId++, kind, nx, ny }
  listeners.forEach((fn) => fn(evt))
}
