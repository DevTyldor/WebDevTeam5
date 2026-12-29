import { ref } from 'vue'
import type { Game } from '../types/Game'
import type { CollectionRecord } from '../types/CollectionRecord'
import type { Shelf } from '../types/Shelf'

export const games = ref<Game[]>([])
export const records = ref<CollectionRecord[]>([])
export const shelves = ref<Shelf[]>([])

export const loading = ref(false)
export const error = ref<string | null>(null)

export function getErrorMessage(err: unknown) {
  if (err instanceof Error) {
    return err.message
  }
  return 'An unknown error occurred'
}
