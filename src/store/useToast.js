import { create } from 'zustand'

let counter = 0

export const useToast = create((set) => ({
  toasts: [],
  push: (toast) => {
    const id = ++counter
    set((s) => ({ toasts: [...s.toasts, { id, ...toast }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
