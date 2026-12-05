import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

export interface GuestCartItem {
  sizeId: string;
  productId: string;
  productName: string;
  productImage: string;
  categoryName?: string;
  sizeName: string;
  price: number;
  stock: number;
  quantity: number;
}

interface CartUiState {
  guestItems: GuestCartItem[];
  drawerOpen: boolean;
  lastAddedSizeId: string | null;
}

const GUEST_CART_KEY = "e_nursery_guest_cart";

const loadGuestCart = (): GuestCartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GuestCartItem[]) : [];
  } catch {
    return [];
  }
};

const persistGuestCart = (items: GuestCartItem[]) => {
  if (typeof window === "undefined") return;
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(GUEST_CART_KEY);
    } else {
      window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota errors
  }
};

const initialState: CartUiState = {
  guestItems: loadGuestCart(),
  drawerOpen: false,
  lastAddedSizeId: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addGuestCartItem: (state, action: PayloadAction<GuestCartItem>) => {
      const incoming = action.payload;
      const existing = state.guestItems.find(
        (item) => item.sizeId === incoming.sizeId,
      );
      if (existing) {
        const cap = incoming.stock > 0 ? incoming.stock : existing.quantity + incoming.quantity;
        existing.quantity = Math.min(cap, existing.quantity + incoming.quantity);
        existing.price = incoming.price;
        existing.stock = incoming.stock;
      } else {
        const cap = incoming.stock > 0 ? incoming.stock : incoming.quantity;
        state.guestItems.push({
          ...incoming,
          quantity: Math.min(cap, Math.max(1, incoming.quantity)),
        });
      }
      state.lastAddedSizeId = incoming.sizeId;
      persistGuestCart(state.guestItems);
    },
    updateGuestCartItemQuantity: (
      state,
      action: PayloadAction<{ sizeId: string; quantity: number }>,
    ) => {
      const target = state.guestItems.find(
        (item) => item.sizeId === action.payload.sizeId,
      );
      if (!target) return;
      if (action.payload.quantity <= 0) {
        state.guestItems = state.guestItems.filter(
          (item) => item.sizeId !== action.payload.sizeId,
        );
      } else {
        const cap = target.stock > 0 ? target.stock : action.payload.quantity;
        target.quantity = Math.min(cap, action.payload.quantity);
      }
      persistGuestCart(state.guestItems);
    },
    removeGuestCartItem: (state, action: PayloadAction<string>) => {
      state.guestItems = state.guestItems.filter(
        (item) => item.sizeId !== action.payload,
      );
      persistGuestCart(state.guestItems);
    },
    clearGuestCart: (state) => {
      state.guestItems = [];
      persistGuestCart([]);
    },
    setCartDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.drawerOpen = action.payload;
    },
    setLastAddedSizeId: (state, action: PayloadAction<string | null>) => {
      state.lastAddedSizeId = action.payload;
    },
  },
});

export const {
  addGuestCartItem,
  updateGuestCartItemQuantity,
  removeGuestCartItem,
  clearGuestCart,
  setCartDrawerOpen,
  setLastAddedSizeId,
} = cartSlice.actions;

export const selectGuestCartItems = (state: RootState) => state.cart.guestItems;
export const selectCartDrawerOpen = (state: RootState) => state.cart.drawerOpen;
export const selectLastAddedSizeId = (state: RootState) =>
  state.cart.lastAddedSizeId;

export default cartSlice.reducer;
