export interface Game {
  id: number
  title: string
  publisher: string
  releaseYear: number
  category: string
  minPlayers: number
  maxPlayers: number
  playingTime: number
  image?: string
}
