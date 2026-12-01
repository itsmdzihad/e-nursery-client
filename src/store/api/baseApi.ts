import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { apiBaseUrl } from "@/config";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: apiBaseUrl,
    credentials: "include",
  }),
  tagTypes: [
    "AuthUser",
    "Profile",
    "Category",
    "CategoryTree",
    "Product",
    "Order",
    "Payment",
    "User",
  ],
  endpoints: () => ({}),
});
