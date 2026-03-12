import { create } from 'zustand'

export interface User {
  id: string
  email: string
  name: string
  phone?: string
  role: string
  lawyer?: {
    id: string
    syndicateCardNumber: string
    professionalTitle?: string
    specialization?: string
    whatsappNumber: string
    isVerified: boolean
    verificationStatus: string
    profileImage?: string
    bio?: string
    availableCities: string
    availableCourts: string
    tasksCompleted: number
    tasksInProgress: number
    averageRating: number
    totalReviews: number
    completionRate: number
    onTimeDeliveryRate: number
    subscriptionType: string
    isActive: boolean
    isSuspended: boolean
    workingHours?: string
  }
}

interface AuthState {
  user: User | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  fetchUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  
  login: async (email: string, password: string) => {
    set({ isLoading: true })
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'فشل تسجيل الدخول')
      }

      set({ user: data.user, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: async () => {
    set({ isLoading: true })
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
      })
      set({ user: null, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  fetchUser: async () => {
    set({ isLoading: true })
    try {
      const response = await fetch('/api/auth/me')

      if (!response.ok) {
        set({ user: null, isLoading: false })
        return
      }

      const data = await response.json()
      set({ user: data.user, isLoading: false })
    } catch (error) {
      set({ user: null, isLoading: false })
    }
  },
}))
