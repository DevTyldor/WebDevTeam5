export type RecordStatus = 'Not played yet' | 'In progress' | 'Played'

export interface CollectionRecord {
  id: number
  owner?: {
    id: number
    name: string
  }
  game: {
    id: number
    title: string
  }
  status: RecordStatus
  plays: number
  rating: number
  note: string
}
