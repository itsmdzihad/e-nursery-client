import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

export interface WishlistItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  categoryName?: string;
}

interface WishlistState {
  items: WishlistItem[];
}

const WISHLIST_KEY = "e_nursery_wishlist";

const loadWishlist = (): WishlistItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WishlistItem[]) : [];
  } catch {
    return [];
  }
};

const saveWishlist = (items: WishlistItem[]) => {
  if (typeof window === "undefined") return;
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(WISHLIST_KEY);
    } else {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota errors
  }
};

const initialState: WishlistState = {
  items: loadWishlist(),
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlistItem: (state, action: PayloadAction<WishlistItem>) => {
      const exists = state.items.some(
        (item) => item.productId === action.payload.productId,
      );
      if (exists) {
        state.items = state.items.filter(
          (item) => item.productId !== action.payload.productId,
        );
      } else {
        state.items.unshift(action.payload);
      }
      saveWishlist(state.items);
    },
    removeWishlistItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload,
      );
      saveWishlist(state.items);
    },
    clearWishlist: (state) => {
      state.items = [];
      saveWishlist([]);
    },
  },
});

export const { toggleWishlistItem, removeWishlistItem, clearWishlist } =
  wishlistSlice.actions;

export const selectWishlistItems = (state: RootState) => state.wishlist.items;

export default wishlistSlice.reducer;
