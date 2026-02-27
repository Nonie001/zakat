import { create } from "zustand"
import type { CartItem } from "@/lib/types"

interface CartStore {
  items: CartItem[]
  addItem: (product: Omit<CartItem, "quantity">) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getTotal: () => number
  getTotalItems: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],

  addItem: (product) => {
    set((state) => {
      const existing = state.items.find(
        (item) => item.product_id === product.product_id
      )

      if (existing) {
        // ไม่ให้เพิ่มเกิน stock
        if (existing.quantity >= product.stock) return state

        return {
          items: state.items.map((item) =>
            item.product_id === product.product_id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }
      }

      return {
        items: [...state.items, { ...product, quantity: 1 }],
      }
    })
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.product_id !== productId),
    }))
  },

  updateQuantity: (productId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        return {
          items: state.items.filter((item) => item.product_id !== productId),
        }
      }

      return {
        items: state.items.map((item) => {
          if (item.product_id !== productId) return item
          // ไม่ให้เกิน stock
          const newQty = Math.min(quantity, item.stock)
          return { ...item, quantity: newQty }
        }),
      }
    })
  },

  clearCart: () => set({ items: [] }),

  getTotal: () => {
    return get().items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )
  },

  getTotalItems: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0)
  },
}))
