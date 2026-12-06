export interface Shelf {
  id: number
  owner?: {
    id: number
    name: string
  }
  name: string
  description: string
  isPublic: boolean
  games: {
    id: number
    title: string
    image?: string
  }[]
}
