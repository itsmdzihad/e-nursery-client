import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/store/features/auth/authApi";
import type {
  BackendPaymentMethod,
  OrderPaymentStatus,
  OrderStatus,
  PaginationMeta,
} from "@/store/features/order/orderApi";

export interface ProcessPaymentResult {
  url: string;
  paymentId: string;
  attemptId: string;
  transactionId: string;
}

export interface ApiPaymentAttempt {
  id: string;
  gatewayTransactionId: string;
  transactionId?: string | null;
  status: OrderPaymentStatus;
  attemptedAt: string;
  completedAt?: string | null;
}

export interface ApiPaymentRefund {
  id: string;
  amount: number;
  reason?: string | null;
  status: string;
  refundId?: string | null;
  processedAt?: string | null;
  createdAt: string;
}

export interface ApiPaymentOrderRef {
  id: string;
  fullName: string;
  phone: string;
  total: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  paymentMethod: BackendPaymentMethod;
  createdAt: string;
}

export interface ApiPayment {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  method: BackendPaymentMethod;
  gateway?: string | null;
  transactionId?: string | null;
  status: OrderPaymentStatus;
  createdAt: string;
  updatedAt: string;
  order?: ApiPaymentOrderRef | null;
  paymentAttempts: ApiPaymentAttempt[];
  refunds: ApiPaymentRefund[];
}

export interface PaginatedMyPaymentsResponse {
  meta: PaginationMeta;
  data: ApiPayment[];
}

export interface GetMyPaymentsPaginatedArgs {
  page?: number;
  limit?: number;
  status?: OrderPaymentStatus;
}

export interface PaymentPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaymentsListResponse {
  meta: PaymentPaginationMeta;
  data: ApiPayment[];
}

export interface GetPaymentsQueryArgs {
  page?: number;
  limit?: number;
  status?: OrderPaymentStatus;
  method?: BackendPaymentMethod;
  search?: string;
}

type RawPaymentRefund = Omit<ApiPaymentRefund, "amount"> & {
  amount: number | string;
};

type RawPaymentOrderRef = Omit<ApiPaymentOrderRef, "total"> & {
  total: number | string;
};

type RawPayment = Omit<ApiPayment, "amount" | "order" | "refunds"> & {
  amount: number | string;
  order?: RawPaymentOrderRef | null;
  refunds?: RawPaymentRefund[];
};

const normalizePayment = (raw: RawPayment): ApiPayment => ({
  ...raw,
  amount: Number(raw.amount) || 0,
  order: raw.order
    ? { ...raw.order, total: Number(raw.order.total) || 0 }
    : null,
  paymentAttempts: Array.isArray(raw.paymentAttempts)
    ? raw.paymentAttempts
    : [],
  refunds: (raw.refunds ?? []).map((r) => ({
    ...r,
    amount: Number(r.amount) || 0,
  })),
});

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllPayments: builder.query<
      PaymentsListResponse,
      GetPaymentsQueryArgs | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        if (args?.page) params.set("page", String(args.page));
        if (args?.limit) params.set("limit", String(args.limit));
        if (args?.status) params.set("status", args.status);
        if (args?.method) params.set("method", args.method);
        if (args?.search?.trim()) params.set("search", args.search.trim());
        const qs = params.toString();
        return qs ? `/payments?${qs}` : "/payments";
      },
      transformResponse: (
        res: ApiResponse<{ meta: PaymentPaginationMeta; data: RawPayment[] }>,
      ) => ({
        meta: res?.data?.meta ?? {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
        data: (res?.data?.data ?? []).map(normalizePayment),
      }),
      providesTags: ["Payment"],
    }),

    getPaymentById: builder.query<ApiPayment, string>({
      query: (paymentId) => `/payments/${paymentId}`,
      transformResponse: (res: ApiResponse<RawPayment>) =>
        normalizePayment(res.data),
      providesTags: (_result, _err, paymentId) => [
        { type: "Payment", id: paymentId },
      ],
    }),

    getMyPayments: builder.query<ApiPayment[], void>({
      query: () => "/payments/my-payments",
      transformResponse: (res: ApiResponse<RawPayment[]>) =>
        Array.isArray(res?.data) ? res.data.map(normalizePayment) : [],
      providesTags: ["Payment"],
    }),

    getPaginatedMyPayments: builder.query<
      PaginatedMyPaymentsResponse,
      GetMyPaymentsPaginatedArgs | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        params.set("page", String(args?.page ?? 1));
        params.set("limit", String(args?.limit ?? 8));
        if (args?.status) params.set("status", args.status);
        return `/payments/my-payments?${params.toString()}`;
      },
      transformResponse: (
        res: ApiResponse<{ meta: PaginationMeta; data: RawPayment[] }>,
      ) => ({
        meta: res?.data?.meta ?? { page: 1, limit: 8, total: 0, totalPage: 1 },
        data: Array.isArray(res?.data?.data)
          ? res.data.data.map(normalizePayment)
          : [],
      }),
      providesTags: ["Payment"],
    }),

    getPaymentByOrderId: builder.query<ApiPayment, string>({
      query: (orderId) => `/payments/order/${orderId}`,
      transformResponse: (res: ApiResponse<RawPayment>) =>
        normalizePayment(res.data),
      providesTags: (_result, _err, orderId) => [
        { type: "Payment", id: `order-${orderId}` },
        "Payment",
      ],
    }),

    createPayment: builder.mutation<ApiPayment, string>({
      query: (orderId) => ({
        url: `/payments/order/${orderId}`,
        method: "POST",
      }),
      transformResponse: (res: ApiResponse<RawPayment>) =>
        normalizePayment(res.data),
      invalidatesTags: ["Payment", "Order"],
    }),

    processPayment: builder.mutation<ProcessPaymentResult, string>({
      query: (paymentId) => ({
        url: `/payments/${paymentId}/process`,
        method: "POST",
      }),
      transformResponse: (res: ApiResponse<ProcessPaymentResult>) => res.data,
      invalidatesTags: ["Payment", "Order"],
    }),
  }),
});

export const {
  useGetAllPaymentsQuery,
  useGetPaymentByIdQuery,
  useGetMyPaymentsQuery,
  useGetPaginatedMyPaymentsQuery,
  useGetPaymentByOrderIdQuery,
  useCreatePaymentMutation,
  useProcessPaymentMutation,
} = paymentApi;
