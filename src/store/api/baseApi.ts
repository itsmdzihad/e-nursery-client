import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { apiBaseUrl } from "@/config";
import type { RootState } from "@/store/store";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: apiBaseUrl,
    credentials: "include",
    prepareHeaders: (headers, { getState }) => {
      const { token, verificationToken } = (getState() as RootState).auth;
      if (token && !headers.has("authorization")) {
        headers.set("authorization", `Bearer ${token}`);
      }
      if (verificationToken && !headers.has("x-verification-token")) {
        headers.set("x-verification-token", verificationToken);
      }
      return headers;
    },
  }),
  tagTypes: [
    "AuthUser",
    "Profile",
    "Category",
    "CategoryTree",
    "Product",
    "Cart",
    "Address",
    "Order",
    "Payment",
    "User",
  ],
  endpoints: () => ({}),
});
