import { create } from 'zustand'

interface UIState {
  toast: { message: string; type: 'success' | 'error' | 'info' | 'warning' } | null
  setToast: (toast: { message: string; type: 'success' | 'error' | 'info' | 'warning' } | null) => void
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  toast: null,
  setToast: (toast) => set({ toast }),
  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
}))
