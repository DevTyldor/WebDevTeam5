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

  async function addNewGame(title: string, publisher: string, releaseYear: number, category: string, minPlayers: number, maxPlayers: number, playingTime: number, image: string) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      const created = await request<Game>('/api/games', {
        method: 'POST',
        body: JSON.stringify({ title, publisher, releaseYear, category, minPlayers, maxPlayers, playingTime, image }),
      })
      games.value.push(created)
      return created
    } catch (err) {
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'An unknown error occurred'
      }
      return undefined
    } finally {
      loading.value = false
    }
  }

  function hasGame(gameId: number) {
    return myGames.value.some(r => r.game.id === gameId)
  }

  async function addGame(gameId: number, status: RecordStatus, note: string) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      const created = await request<CollectionRecord>('/api/collections', {
        method: 'POST',
        body: JSON.stringify({ gameId, status, note }),
      })
      records.value.push(created)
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

  async function removeGame(id: number) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      await request<void>(`/api/collections/${id}`, {
        method: 'DELETE',
      })
      const record = records.value.find(record => record.id === id)
      if (record) {
        for (const shelf of myShelves.value) {
          shelf.games = shelf.games.filter(game => game.id !== record.game.id)
        }
      }
      records.value = records.value.filter(record => record.id !== id)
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

  async function addPlay(id: number) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      const updated = await request<CollectionRecord>(`/api/collections/${id}/plays`, {
        method: 'POST',
      })
      const record = records.value.find(record => record.id === id)
      if (record) {
        record.plays = updated.plays
        record.status = updated.status
      }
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

  async function rateGame(id: number, rating: number) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      const updated = await request<CollectionRecord>(`/api/collections/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ rating }),
      })
      const record = records.value.find(record => record.id === id)
      if (record) {
        record.rating = updated.rating
      }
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

  async function updateNote(id: number, note: string) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      const updated = await request<CollectionRecord>(`/api/collections/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ note }),
      })
      const record = records.value.find(record => record.id === id)
      if (record) {
        record.note = updated.note
      }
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

  function getShelf(id: number) {
    return shelves.value.find(s => s.id === id)
  }

  async function getAllPublicShelves() {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      return await request<Shelf[]>('/api/shelves/public')
    } catch (err) {
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'An unknown error occurred'
      }
      return undefined
    } finally {
      loading.value = false
    }
  }

  async function getPublicShelf(id: number) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      return await request<Shelf>(`/api/shelves/public/${id}`)
    } catch (err) {
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'An unknown error occurred'
      }
      return undefined
    } finally {
      loading.value = false
    }
  }

  function getShelfGames(id: number) {
    const shelf = getShelf(id)
    if (!shelf) {
      return []
    }
    return records.value.filter(r => shelf.games.some(game => game.id === r.game.id))
  }

  async function addShelf(name: string, description: string, isPublic: boolean) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      const created = await request<Shelf>('/api/shelves', {
        method: 'POST',
        body: JSON.stringify({ name, description, isPublic }),
      })
      shelves.value.push(created)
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

  async function updateShelf(id: number, name: string, description: string, isPublic: boolean) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      const updated = await request<Shelf>(`/api/shelves/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name, description, isPublic }),
      })
      const shelf = getShelf(id)
      if (shelf) {
        shelf.name = updated.name
        shelf.description = updated.description
        shelf.isPublic = updated.isPublic
      }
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

  async function deleteShelf(id: number) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      await request<void>(`/api/shelves/${id}`, {
        method: 'DELETE',
      })
      shelves.value = shelves.value.filter(shelf => shelf.id !== id)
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

  async function addToShelf(shelfId: number, gameId: number) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      const updated = await request<Shelf>(`/api/shelves/${shelfId}/games`, {
        method: 'POST',
        body: JSON.stringify({ gameId }),
      })
      const shelf = getShelf(shelfId)
      if (shelf) {
        shelf.games = updated.games
      }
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

  async function removeFromShelf(shelfId: number, gameId: number) {
    if (loading.value) return

    loading.value = true
    error.value = null

    try {
      await request<void>(`/api/shelves/${shelfId}/games/${gameId}`, {
        method: 'DELETE',
      })
      const shelf = getShelf(shelfId)
      if (shelf) {
        shelf.games = shelf.games.filter(game => game.id !== gameId)
      }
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
    updateNote,
    getShelf,
    getAllPublicShelves,
    getPublicShelf,
    getShelfGames,
    addShelf,
    updateShelf,
    deleteShelf,
    addToShelf,
    removeFromShelf
  }
}
