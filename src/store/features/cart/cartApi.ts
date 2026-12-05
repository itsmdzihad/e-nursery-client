import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/store/features/auth/authApi";

export interface CartProductRef {
  id: string;
  name: string;
  description?: string | null;
  images: string[];
  price: number;
}

export interface CartSizeRef {
  id: string;
  name: string;
  images: string[];
  quantity: number;
  price: number;
  productId: string;
}

export interface ApiCartItem {
  id: string;
  cartId: string;
  productId: string;
  sizeId: string;
  quantity: number;
  product: CartProductRef;
  size: CartSizeRef;
}

export interface ApiCart {
  id?: string;
  items: ApiCartItem[];
  totalItems: number;
  subtotal: number;
}

type RawCartProduct = Omit<CartProductRef, "price"> & {
  price: number | string;
};

type RawCartSize = Omit<CartSizeRef, "price"> & {
  price: number | string;
};

type RawCartItem = Omit<ApiCartItem, "product" | "size"> & {
  product: RawCartProduct;
  size: RawCartSize;
};

type RawCart = {
  id?: string;
  items?: RawCartItem[];
  totalItems?: number;
  subtotal?: number;
};

const normalizeCartItem = (raw: RawCartItem): ApiCartItem => ({
  ...raw,
  product: {
    ...raw.product,
    images: Array.isArray(raw.product?.images) ? raw.product.images : [],
    price: Number(raw.product?.price) || 0,
  },
  size: {
    ...raw.size,
    images: Array.isArray(raw.size?.images) ? raw.size.images : [],
    price: Number(raw.size?.price) || 0,
  },
});

const normalizeCart = (raw?: RawCart): ApiCart => {
  const items = (raw?.items ?? []).map(normalizeCartItem);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.size.price * item.quantity,
    0,
  );
  return {
    id: raw?.id,
    items,
    totalItems,
    subtotal,
  };
};

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyCart: builder.query<ApiCart, void>({
      query: () => "/carts/me",
      transformResponse: (res: ApiResponse<RawCart>) => normalizeCart(res?.data),
      providesTags: ["Cart"],
    }),

    addItemToCart: builder.mutation<
      ApiCartItem,
      { sizeId: string; quantity: number }
    >({
      query: (body) => ({
        url: "/carts/me/items",
        method: "POST",
        body,
      }),
      transformResponse: (res: ApiResponse<RawCartItem>) =>
        normalizeCartItem(res.data),
      invalidatesTags: ["Cart"],
    }),

    updateCartItemQuantity: builder.mutation<
      ApiCartItem,
      { itemId: string; quantity: number }
    >({
      query: ({ itemId, quantity }) => ({
        url: `/carts/me/items/${itemId}`,
        method: "PATCH",
        body: { quantity },
      }),
      transformResponse: (res: ApiResponse<RawCartItem>) =>
        normalizeCartItem(res.data),
      invalidatesTags: ["Cart"],
    }),

    removeCartItem: builder.mutation<null, string>({
      query: (itemId) => ({
        url: `/carts/me/items/${itemId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),

    clearCart: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: "/carts/me/items",
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),
  }),
});

export const {
  useGetMyCartQuery,
  useAddItemToCartMutation,
  useUpdateCartItemQuantityMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
} = cartApi;
