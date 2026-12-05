import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/store/features/auth/authApi";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type OrderPaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "PARTIALLY_REFUNDED"
  | "CANCELLED"
  | "REFUNDED";

export type BackendPaymentMethod = "COD" | "ONLINE" | "SSLCOMMERZ";

export interface CreateOrderPayload {
  addressId: string;
  paymentMethod: "COD" | "ONLINE";
}

export interface ApiOrderItem {
  id: string;
  orderId: string;
  productId: string;
  sizeId: string;
  productName: string;
  sizeName: string;
  price: number;
  quantity: number;
  subtotal: number;
  product?: {
    id: string;
    name: string;
    images: string[];
  } | null;
  size?: {
    id: string;
    name: string;
    images: string[];
  } | null;
}

export interface ApiOrder {
  id: string;
  userId: string;
  addressId: string;
  fullName: string;
  phone: string;
  country: string;
  division: string;
  district: string;
  upazila: string;
  area: string;
  postalCode?: string | null;
  addressLine: string;
  landmark?: string | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: BackendPaymentMethod;
  paymentStatus: OrderPaymentStatus;
  status: OrderStatus;
  cancelReason?: string | null;
  createdAt: string;
  updatedAt: string;
  items: ApiOrderItem[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface OrdersListResponse {
  meta: PaginationMeta;
  data: ApiOrder[];
}

export interface GetOrdersQueryArgs {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
}

type RawOrderItem = Omit<ApiOrderItem, "price" | "subtotal"> & {
  price: number | string;
  subtotal: number | string;
};

type RawOrder = Omit<ApiOrder, "subtotal" | "deliveryFee" | "total" | "items"> & {
  subtotal: number | string;
  deliveryFee: number | string;
  total: number | string;
  items?: RawOrderItem[];
};

const normalizeOrder = (raw: RawOrder): ApiOrder => ({
  ...raw,
  subtotal: Number(raw.subtotal) || 0,
  deliveryFee: Number(raw.deliveryFee) || 0,
  total: Number(raw.total) || 0,
  items: (raw.items ?? []).map((item) => ({
    ...item,
    price: Number(item.price) || 0,
    subtotal: Number(item.subtotal) || 0,
  })),
});

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const ALLOWED_ORDER_PAYMENT_TRANSITIONS: Record<
  OrderPaymentStatus,
  OrderPaymentStatus[]
> = {
  UNPAID: ["PENDING", "CANCELLED"],
  PENDING: ["PAID", "FAILED", "CANCELLED"],
  PAID: ["PARTIALLY_REFUNDED", "REFUNDED"],
  FAILED: ["PENDING", "CANCELLED"],
  PARTIALLY_REFUNDED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllOrders: builder.query<OrdersListResponse, GetOrdersQueryArgs | void>({
      query: (args) => {
        const params = new URLSearchParams();
        if (args?.page) params.set("page", String(args.page));
        if (args?.limit) params.set("limit", String(args.limit));
        if (args?.status) params.set("status", args.status);
        if (args?.paymentStatus) params.set("paymentStatus", args.paymentStatus);
        const qs = params.toString();
        return qs ? `/orders?${qs}` : "/orders";
      },
      transformResponse: (
        res: ApiResponse<{ meta: PaginationMeta; data: RawOrder[] }>,
      ) => ({
        meta: res?.data?.meta ?? { page: 1, limit: 10, total: 0, totalPage: 0 },
        data: (res?.data?.data ?? []).map(normalizeOrder),
      }),
      providesTags: ["Order"],
    }),

    getMyOrders: builder.query<
      OrdersListResponse,
      { page?: number; limit?: number; status?: OrderStatus } | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        if (args?.page) params.set("page", String(args.page));
        if (args?.limit) params.set("limit", String(args.limit));
        if (args?.status) params.set("status", args.status);
        const qs = params.toString();
        return qs ? `/orders/my-orders?${qs}` : "/orders/my-orders";
      },
      transformResponse: (
        res: ApiResponse<{ meta: PaginationMeta; data: RawOrder[] }>,
      ) => ({
        meta: res?.data?.meta ?? { page: 1, limit: 10, total: 0, totalPage: 0 },
        data: (res?.data?.data ?? []).map(normalizeOrder),
      }),
      providesTags: ["Order"],
    }),

    createOrder: builder.mutation<ApiOrder, CreateOrderPayload>({
      query: (body) => ({
        url: "/orders",
        method: "POST",
        body,
      }),
      transformResponse: (res: ApiResponse<RawOrder>) =>
        normalizeOrder(res.data),
      invalidatesTags: ["Order", "Cart", "Product"],
    }),

    getSingleOrder: builder.query<ApiOrder, string>({
      query: (orderId) => `/orders/${orderId}`,
      transformResponse: (res: ApiResponse<RawOrder>) =>
        normalizeOrder(res.data),
      providesTags: (_result, _err, orderId) => [{ type: "Order", id: orderId }],
    }),

    updateOrderStatus: builder.mutation<
      ApiOrder,
      { orderId: string; status: OrderStatus }
    >({
      query: ({ orderId, status }) => ({
        url: `/orders/${orderId}/status`,
        method: "PATCH",
        body: { status },
      }),
      transformResponse: (res: ApiResponse<RawOrder>) =>
        normalizeOrder(res.data),
      invalidatesTags: ["Order", "Payment"],
    }),

    updateOrderPaymentStatus: builder.mutation<
      ApiOrder,
      { orderId: string; paymentStatus: OrderPaymentStatus }
    >({
      query: ({ orderId, paymentStatus }) => ({
        url: `/orders/${orderId}/payment-status`,
        method: "PATCH",
        body: { paymentStatus },
      }),
      transformResponse: (res: ApiResponse<RawOrder>) =>
        normalizeOrder(res.data),
      invalidatesTags: ["Order", "Payment"],
    }),

    cancelOrder: builder.mutation<
      ApiOrder,
      { orderId: string; reason: string }
    >({
      query: ({ orderId, reason }) => ({
        url: `/orders/${orderId}/cancel`,
        method: "PATCH",
        body: { reason },
      }),
      transformResponse: (res: ApiResponse<RawOrder>) =>
        normalizeOrder(res.data),
      invalidatesTags: ["Order", "Product", "Payment"],
    }),
  }),
});

export const {
  useGetAllOrdersQuery,
  useGetMyOrdersQuery,
  useCreateOrderMutation,
  useGetSingleOrderQuery,
  useUpdateOrderStatusMutation,
  useUpdateOrderPaymentStatusMutation,
  useCancelOrderMutation,
} = orderApi;
