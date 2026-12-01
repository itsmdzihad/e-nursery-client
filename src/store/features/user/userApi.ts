import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/store/features/auth/authApi";
import type { AuthRole, AuthUser } from "@/store/features/auth/authSlice";
import type { PaginationMeta } from "@/store/features/order/orderApi";

export interface UsersListResponse {
  meta: PaginationMeta;
  data: AuthUser[];
}

export interface GetAllUsersArgs {
  page?: number;
  limit?: number;
  search?: string;
  role?: AuthRole;
  isVerified?: boolean;
}

export interface UpdateUserArgs {
  userId: string;
  name?: string;
  email?: string;
  role?: AuthRole;
  isVerified?: boolean;
}

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query<UsersListResponse, GetAllUsersArgs | void>({
      query: (args) => {
        const params = new URLSearchParams();
        if (args?.page) params.set("page", String(args.page));
        if (args?.limit) params.set("limit", String(args.limit));
        if (args?.search?.trim()) params.set("search", args.search.trim());
        if (args?.role) params.set("role", args.role);
        if (args?.isVerified !== undefined) {
          params.set("isVerified", String(args.isVerified));
        }
        const qs = params.toString();
        return qs ? `/users?${qs}` : "/users";
      },
      transformResponse: (res: ApiResponse<UsersListResponse>) =>
        res?.data ?? {
          meta: { page: 1, limit: 10, total: 0, totalPage: 0 },
          data: [],
        },
      providesTags: ["User"],
    }),

    getUserById: builder.query<AuthUser, string>({
      query: (userId) => `/users/${userId}`,
      transformResponse: (res: ApiResponse<AuthUser>) => res.data,
      providesTags: (_result, _err, userId) => [{ type: "User", id: userId }],
    }),

    updateUser: builder.mutation<AuthUser, UpdateUserArgs>({
      query: ({ userId, ...body }) => ({
        url: `/users/${userId}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: ApiResponse<AuthUser>) => res.data,
      invalidatesTags: ["User"],
    }),

    updateUserRole: builder.mutation<
      AuthUser,
      { userId: string; role: AuthRole }
    >({
      query: ({ userId, role }) => ({
        url: `/users/${userId}/role`,
        method: "PATCH",
        body: { role },
      }),
      transformResponse: (res: ApiResponse<AuthUser>) => res.data,
      invalidatesTags: ["User"],
    }),

    updateUserVerification: builder.mutation<
      AuthUser,
      { userId: string; isVerified: boolean }
    >({
      query: ({ userId, isVerified }) => ({
        url: `/users/${userId}/verification`,
        method: "PATCH",
        body: { isVerified },
      }),
      transformResponse: (res: ApiResponse<AuthUser>) => res.data,
      invalidatesTags: ["User"],
    }),

    deleteUser: builder.mutation<null, string>({
      query: (userId) => ({
        url: `/users/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useUpdateUserRoleMutation,
  useUpdateUserVerificationMutation,
  useDeleteUserMutation,
} = userApi;
