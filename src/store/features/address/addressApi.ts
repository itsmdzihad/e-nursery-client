import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/store/features/auth/authApi";

export type AddressLabel = "HOME" | "OFFICE" | "OTHER";

export interface ApiAddress {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  country: string;
  division: string;
  district: string;
  upazila?: string | null;
  area?: string | null;
  postalCode?: string | null;
  addressLine: string;
  landmark?: string | null;
  label: AddressLabel;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressPayload {
  fullName: string;
  phone: string;
  country: string;
  division: string;
  district: string;
  upazila?: string;
  area?: string;
  postalCode?: string;
  addressLine: string;
  landmark?: string;
  label?: AddressLabel;
  isDefault?: boolean;
}

export const addressApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyAddresses: builder.query<ApiAddress[], void>({
      query: () => "/addresses/me",
      transformResponse: (res: ApiResponse<ApiAddress[]>) =>
        Array.isArray(res?.data) ? res.data : [],
      providesTags: ["Address"],
    }),

    createAddress: builder.mutation<ApiAddress, AddressPayload>({
      query: (body) => ({
        url: "/addresses",
        method: "POST",
        body,
      }),
      transformResponse: (res: ApiResponse<ApiAddress>) => res.data,
      invalidatesTags: ["Address"],
    }),

    updateAddress: builder.mutation<
      ApiAddress,
      { addressId: string; body: Partial<AddressPayload> }
    >({
      query: ({ addressId, body }) => ({
        url: `/addresses/${addressId}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: ApiResponse<ApiAddress>) => res.data,
      invalidatesTags: ["Address"],
    }),

    setDefaultAddress: builder.mutation<ApiAddress, string>({
      query: (addressId) => ({
        url: `/addresses/${addressId}/default`,
        method: "PATCH",
      }),
      transformResponse: (res: ApiResponse<ApiAddress>) => res.data,
      invalidatesTags: ["Address"],
    }),

    deleteAddress: builder.mutation<unknown, string>({
      query: (addressId) => ({
        url: `/addresses/${addressId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Address"],
    }),
  }),
});

export const {
  useGetMyAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useSetDefaultAddressMutation,
  useDeleteAddressMutation,
} = addressApi;
