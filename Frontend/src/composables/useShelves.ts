import { computed } from 'vue'
import { useAPI } from './useAPI'
import { records, shelves, loading, error, getErrorMessage } from './collectionState'
import type { Shelf } from '../types/Shelf'

export function useShelves() {
  const { request } = useAPI()

  const myShelves = computed(() => {
    return shelves.value
  })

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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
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
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  return {
    myShelves,
    loading,
    error,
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
