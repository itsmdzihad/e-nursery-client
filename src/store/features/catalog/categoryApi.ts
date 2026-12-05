import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/store/features/auth/authApi";
import type { PaginationMeta } from "@/store/features/order/orderApi";

export interface CategorySummaryRef {
  id: string;
  name: string;
  slug: string;
}

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  parentId?: string | null;
  parent?: CategorySummaryRef | null;
  children?: ApiCategory[];
  _count?: {
    children?: number;
    products?: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryMutationArgs {
  name: string;
  description?: string;
  parentId?: string | null;
  imageFile?: File | null;
}

export interface UpdateCategoryArgs extends CategoryMutationArgs {
  categoryId: string;
}

export interface MoveCategoryArgs {
  categoryId: string;
  parentId: string | null;
}

export interface PaginatedCategoriesResponse {
  meta: PaginationMeta;
  data: ApiCategory[];
}

export interface GetCategoriesPaginatedArgs {
  page?: number;
  limit?: number;
  search?: string;
  scope?: "all" | "root" | "sub";
}

export const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<ApiCategory[], void>({
      query: () => "/categories",
      transformResponse: (res: ApiResponse<ApiCategory[]>) => res?.data ?? [],
      providesTags: ["Category"],
    }),

    getPaginatedCategories: builder.query<
      PaginatedCategoriesResponse,
      GetCategoriesPaginatedArgs | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        params.set("page", String(args?.page ?? 1));
        params.set("limit", String(args?.limit ?? 10));
        if (args?.search?.trim()) params.set("search", args.search.trim());
        if (args?.scope && args.scope !== "all") {
          params.set("scope", args.scope);
        }
        return `/categories?${params.toString()}`;
      },
      transformResponse: (
        res: ApiResponse<{ meta: PaginationMeta; data: ApiCategory[] }>,
      ) => ({
        meta: res?.data?.meta ?? { page: 1, limit: 10, total: 0, totalPage: 1 },
        data: res?.data?.data ?? [],
      }),
      providesTags: ["Category"],
    }),

    getCategoryTree: builder.query<ApiCategory[], void>({
      query: () => "/categories/tree",
      transformResponse: (res: ApiResponse<ApiCategory[]>) => res?.data ?? [],
      providesTags: ["CategoryTree"],
    }),

    getRootCategories: builder.query<ApiCategory[], void>({
      query: () => "/categories/roots",
      transformResponse: (res: ApiResponse<ApiCategory[]>) => res?.data ?? [],
      providesTags: ["Category"],
    }),

    getSingleCategory: builder.query<ApiCategory, string>({
      query: (categoryId) => `/categories/${categoryId}`,
      transformResponse: (res: ApiResponse<ApiCategory>) => res.data,
      providesTags: (_result, _err, categoryId) => [
        { type: "Category", id: categoryId },
      ],
    }),

    getCategoryChildren: builder.query<ApiCategory[], string>({
      query: (categoryId) => `/categories/${categoryId}/children`,
      transformResponse: (res: ApiResponse<ApiCategory[]>) => res?.data ?? [],
      providesTags: ["Category"],
    }),

    checkSlugAvailability: builder.query<{ available: boolean }, string>({
      query: (slug) => `/categories/slug/check/${encodeURIComponent(slug)}`,
      transformResponse: (res: ApiResponse<{ available: boolean }>) =>
        res?.data ?? { available: false },
    }),

    createCategory: builder.mutation<ApiCategory, CategoryMutationArgs>({
      query: ({ name, description, parentId, imageFile }) => {
        const formData = new FormData();
        formData.append(
          "data",
          JSON.stringify({
            name: name.trim(),
            ...(description?.trim() ? { description: description.trim() } : {}),
            ...(parentId ? { parentId } : {}),
          }),
        );
        if (imageFile) {
          formData.append("categoryImg", imageFile);
        }
        return {
          url: "/categories",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Category", "CategoryTree"],
    }),

    updateCategory: builder.mutation<ApiCategory, UpdateCategoryArgs>({
      query: ({ categoryId, name, description, parentId, imageFile }) => {
        const formData = new FormData();
        formData.append(
          "data",
          JSON.stringify({
            name: name.trim(),
            description: description?.trim() ?? "",
            parentId: parentId || null,
          }),
        );
        if (imageFile) {
          formData.append("categoryImg", imageFile);
        }
        return {
          url: `/categories/${categoryId}`,
          method: "PATCH",
          body: formData,
        };
      },
      invalidatesTags: ["Category", "CategoryTree"],
    }),

    moveCategory: builder.mutation<ApiCategory, MoveCategoryArgs>({
      query: ({ categoryId, parentId }) => ({
        url: `/categories/${categoryId}/move`,
        method: "PATCH",
        body: { parentId },
      }),
      invalidatesTags: ["Category", "CategoryTree"],
    }),

    deleteCategory: builder.mutation<ApiCategory, string>({
      query: (categoryId) => ({
        url: `/categories/${categoryId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Category", "CategoryTree"],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetPaginatedCategoriesQuery,
  useGetCategoryTreeQuery,
  useGetRootCategoriesQuery,
  useGetSingleCategoryQuery,
  useGetCategoryChildrenQuery,
  useCheckSlugAvailabilityQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useMoveCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;
