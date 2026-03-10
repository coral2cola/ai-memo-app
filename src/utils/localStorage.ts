import { Memo } from '@/types/memo'

const STORAGE_KEY = 'memo-app-memos'
const MIGRATED_KEY = 'memo-app-migrated-to-supabase'

export const localStorageUtils = {
  getMemos: (): Memo[] => {
    if (typeof window === 'undefined') return []
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Error loading memos from localStorage:', error)
      return []
    }
  },

  isMigrated: (): boolean => {
    if (typeof window === 'undefined') return true
    return localStorage.getItem(MIGRATED_KEY) === 'true'
  },

  markMigrated: (): void => {
    if (typeof window === 'undefined') return
    localStorage.setItem(MIGRATED_KEY, 'true')
  },

  clearMemos: (): void => {
    if (typeof window === 'undefined') return
    localStorage.removeItem(STORAGE_KEY)
  },
}
