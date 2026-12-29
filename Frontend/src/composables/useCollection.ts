import { computed } from 'vue'
import { useAPI } from './useAPI'
import { games, records, shelves, loading, error, getErrorMessage } from './collectionState'
import type { Game } from '../types/Game'
import type { CollectionRecord, RecordStatus } from '../types/CollectionRecord'
import type { Shelf } from '../types/Shelf'

export function useCollection() {
  const { request } = useAPI()

  const myGames = computed(() => {
    return records.value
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
        for (const shelf of shelves.value) {
          shelf.games = shelf.games.filter(game => game.id !== record.game.id)
        }
      }
      records.value = records.value.filter(record => record.id !== id)
    } catch (err) {
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  return {
    games,
    myGames,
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
    updateNote
  }
}
