import { ref, computed } from 'vue'
import { useAPI } from './useAPI'
import type { Game } from '../types/Game'
import type { CollectionRecord, RecordStatus } from '../types/CollectionRecord'
import type { Shelf } from '../types/Shelf'

const games = ref<Game[]>([])
const records = ref<CollectionRecord[]>([])
const shelves = ref<Shelf[]>([])

const loading = ref(false)
const error = ref<string | null>(null)

export function useCollection() {
  const { request } = useAPI()

  const myGames = computed(() => {
    return records.value
  })

  const myShelves = computed(() => {
    return shelves.value
  })

  const tooManyInProgress = computed(() => {
    const inProgress = myGames.value.filter(r => r.status === 'In progress')
    return inProgress.length >= 3
  })

  function getTitle(gameId: number) {
    const game = games.value.find(g => g.id === gameId)
    if (game) {
      return game.title
    }
    return ''
  }

  function getImage(gameId: number) {
    const game = games.value.find(g => g.id === gameId)
    if (game && game.image) {
      return game.image
    }
    return ''
  }

  async function fetchCollection() {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      games.value = await request<Game[]>('/api/games')
      records.value = await request<CollectionRecord[]>('/api/collections')
      shelves.value = await request<Shelf[]>('/api/shelves')
    } catch (err) {
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'An unknown error occurred'
      }
    } finally {
      loading.value = false
    }
  }

  function addNewGame(title: string, image: string) {
    for (const game of games.value) {
      if (game.title.toLowerCase() === title.toLowerCase()) {
        addGame(game.id, 'Not played yet', '')
        return
      }
    }

    const newGame: Game = {
      id: Date.now(),
      title
    }
    if (image !== '') {
      newGame.image = image
    }
    games.value.push(newGame)
    addGame(newGame.id, 'Not played yet', '')
  }

  function hasGame(gameId: number) {
    return myGames.value.some(r => r.game.id === gameId)
  }

  function addGame(gameId: number, status: RecordStatus, note: string) {
    const newRecord: CollectionRecord = {
      id: Date.now(),
      game: {
        id: gameId,
        title: getTitle(gameId)
      },
      status,
      plays: 0,
      rating: 0,
      note
    }
    records.value.push(newRecord)
  }

  function removeGame(id: number) {
    const record = records.value.find(r => r.id === id)
    if (record) {
      for (const shelf of myShelves.value) {
        shelf.games = shelf.games.filter(game => game.id !== record.game.id)
      }
    }
    records.value = records.value.filter(r => r.id !== id)
  }

  function addPlay(id: number) {
    const record = records.value.find(r => r.id === id)
    if (record) {
      record.plays++
      record.status = 'Played'
    }
  }

  function rateGame(id: number, rating: number) {
    const record = records.value.find(r => r.id === id)
    if (record) {
      record.rating = rating
    }
  }

  function getShelf(id: number) {
    return shelves.value.find(s => s.id === id)
  }

  function getShelfGames(id: number) {
    const shelf = getShelf(id)
    if (!shelf) {
      return []
    }
    return records.value.filter(r => shelf.games.some(game => game.id === r.game.id))
  }

  function addShelf(name: string, description: string, isPublic: boolean) {
    const newShelf: Shelf = {
      id: Date.now(),
      name,
      description,
      isPublic,
      games: []
    }
    shelves.value.push(newShelf)
  }

  function deleteShelf(id: number) {
    shelves.value = shelves.value.filter(s => s.id !== id)
  }

  function addToShelf(shelfId: number, gameId: number) {
    const shelf = getShelf(shelfId)
    if (shelf && !shelf.games.some(game => game.id === gameId)) {
      shelf.games.push({
        id: gameId,
        title: getTitle(gameId)
      })
    }
  }

  function removeFromShelf(shelfId: number, gameId: number) {
    const shelf = getShelf(shelfId)
    if (shelf) {
      shelf.games = shelf.games.filter(game => game.id !== gameId)
    }
  }

  return {
    games,
    myGames,
    myShelves,
    tooManyInProgress,
    loading,
    error,
    getImage,
    fetchCollection,
    addNewGame,
    hasGame,
    addGame,
    removeGame,
    addPlay,
    rateGame,
    getShelf,
    getShelfGames,
    addShelf,
    deleteShelf,
    addToShelf,
    removeFromShelf
  }
}
