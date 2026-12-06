import { baseApi } from "@/store/api/baseApi";
import type { ApiResponse } from "@/store/features/auth/authApi";
import type { PaginationMeta } from "@/store/features/order/orderApi";
import type { ApiCategory } from "./categoryApi";

export interface ApiProductSize {
  id: string;
  name: string;
  images: string[];
  quantity: number;
  price: number;
  productId?: string;
}

export interface ApiProduct {
  id: string;
  name: string;
  description: string;
  images: string[];
  price: number;
  quantity?: number;
  categoryId?: string | null;
  category?: ApiCategory | null;
  sizes: ApiProductSize[];
  createdAt?: string;
  updatedAt?: string;
}

type RawProductSize = Omit<ApiProductSize, "price" | "quantity"> & {
  price: number | string;
  quantity: number | string;
};

type RawProduct = Omit<ApiProduct, "price" | "sizes"> & {
  price: number | string;
  sizes?: RawProductSize[];
};

const normalizeProduct = (raw: RawProduct): ApiProduct => ({
  ...raw,
  price: Number(raw.price) || 0,
  quantity: raw.quantity !== undefined ? Number(raw.quantity) : undefined,
  images: Array.isArray(raw.images) ? raw.images : [],
  sizes: (raw.sizes ?? []).map((size) => ({
    ...size,
    price: Number(size.price) || 0,
    quantity: Number(size.quantity) || 0,
    images: Array.isArray(size.images) ? size.images : [],
  })),
});

/** Lowest configured variant price across all sizes (matches backend base price). */
export const getProductBasePrice = (
  product: Pick<ApiProduct, "price" | "sizes">,
): number => {
  if (!product.sizes?.length) return Number(product.price) || 0;
  const prices = product.sizes
    .map((s) => Number(s.price))
    .filter((p) => Number.isFinite(p) && p > 0);
  return prices.length > 0 ? Math.min(...prices) : Number(product.price) || 0;
};

/** Picks the lowest-priced available size variant for quick Add to Basket / Buy Now. */
export const getDefaultCartSize = (
  product: Pick<ApiProduct, "sizes">,
): ApiProductSize | undefined => {
  if (!product.sizes?.length) return undefined;
  const inStock = product.sizes.filter((s) => s.quantity > 0);
  const pool = inStock.length > 0 ? inStock : product.sizes;
  return [...pool].sort((a, b) => Number(a.price) - Number(b.price))[0];
};

/** Storefront card price matching the default variant added by Add to Basket. */
export const getStorefrontProductPrice = (
  product: Pick<ApiProduct, "price" | "sizes">,
): number => {
  const defaultSize = getDefaultCartSize(product);
  return defaultSize ? Number(defaultSize.price) : getProductBasePrice(product);
};

export interface CreateProductSizeInput {
  clientId: string;
  name: string;
  quantity: number;
  price: number;
  files: File[];
}

export interface CreateProductArgs {
  name: string;
  description: string;
  price?: number;
  categoryId: string;
  images: File[];
  sizes: CreateProductSizeInput[];
}

export interface UpdateProductImageInput {
  id: string;
  previous: string;
  file: File;
}

export interface UpdateProductSizeInput {
  action: "add" | "update" | "delete";
  id: string;
  name?: string;
  quantity?: number;
  price?: number;
  files?: File[];
}

export interface UpdateProductArgs {
  productId: string;
  name?: string;
  description?: string;
  price?: number;
  categoryId?: string;
  images?: UpdateProductImageInput[];
  sizes?: UpdateProductSizeInput[];
}

export interface PaginatedProductsResponse {
  meta: PaginationMeta;
  data: ApiProduct[];
}

export interface GetProductsPaginatedArgs {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
}

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<ApiProduct[], void>({
      query: () => "/products",
      transformResponse: (res: ApiResponse<RawProduct[]>) =>
        (res?.data ?? []).map(normalizeProduct),
      providesTags: ["Product"],
    }),

    getPaginatedProducts: builder.query<
      PaginatedProductsResponse,
      GetProductsPaginatedArgs | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        params.set("page", String(args?.page ?? 1));
        params.set("limit", String(args?.limit ?? 10));
        if (args?.search?.trim()) params.set("search", args.search.trim());
        if (args?.categoryId && args.categoryId !== "all") {
          params.set("categoryId", args.categoryId);
        }
        return `/products?${params.toString()}`;
      },
      transformResponse: (
        res: ApiResponse<{ meta: PaginationMeta; data: RawProduct[] }>,
      ) => ({
        meta: res?.data?.meta ?? { page: 1, limit: 10, total: 0, totalPage: 1 },
        data: (res?.data?.data ?? []).map(normalizeProduct),
      }),
      providesTags: ["Product"],
    }),

    getProductById: builder.query<ApiProduct, string>({
      query: (id) => `/products/${id}`,
      transformResponse: (res: ApiResponse<RawProduct>) =>
        normalizeProduct(res.data),
      providesTags: (_result, _err, id) => [{ type: "Product", id }],
    }),

    getProductsByCategory: builder.query<
      ApiProduct[],
      { categoryId: string; includeSubcategories?: boolean }
    >({
      query: ({ categoryId, includeSubcategories }) =>
        includeSubcategories
          ? `/categories/${categoryId}/products/all`
          : `/categories/${categoryId}/products`,
      transformResponse: (res: ApiResponse<RawProduct[]>) =>
        (res?.data ?? []).map(normalizeProduct),
      providesTags: ["Product"],
    }),

    createProduct: builder.mutation<ApiProduct, CreateProductArgs>({
      query: ({ name, description, price, categoryId, images, sizes }) => {
        const formData = new FormData();
        formData.append(
          "data",
          JSON.stringify({
            name: name.trim(),
            description: description.trim(),
            ...(price !== undefined ? { price: Number(price) } : {}),
            categoryId,
            sizes: sizes.map((s) => ({
              clientId: s.clientId,
              name: s.name.trim(),
              quantity: Number(s.quantity),
              price: Number(s.price),
            })),
          }),
        );

        images.slice(0, 3).forEach((file) => {
          formData.append("images", file);
        });

        sizes.forEach((size) => {
          size.files.slice(0, 3).forEach((file) => {
            formData.append(size.clientId, file);
          });
        });

        return {
          url: "/products",
          method: "POST",
          body: formData,
        };
      },
      transformResponse: (res: ApiResponse<RawProduct>) =>
        normalizeProduct(res.data),
      invalidatesTags: ["Product", "Category", "CategoryTree"],
    }),

    updateProduct: builder.mutation<ApiProduct, UpdateProductArgs>({
      query: ({
        productId,
        name,
        description,
        price,
        categoryId,
        images,
        sizes,
      }) => {
        const formData = new FormData();
        const payload: Record<string, unknown> = {};
        if (name !== undefined) payload.name = name.trim();
        if (description !== undefined) payload.description = description.trim();
        if (price !== undefined) payload.price = Number(price);
        if (categoryId !== undefined) payload.categoryId = categoryId;

        if (images && images.length > 0) {
          payload.images = images.map((img) => ({
            id: img.id,
            previous: img.previous,
          }));
          images.forEach((img) => {
            formData.append(img.id, img.file);
          });
        }

        if (sizes && sizes.length > 0) {
          payload.sizes = sizes.map((s) => ({
            action: s.action,
            id: s.id,
            ...(s.name !== undefined ? { name: s.name.trim() } : {}),
            ...(s.quantity !== undefined
              ? { quantity: Number(s.quantity) }
              : {}),
            ...(s.price !== undefined ? { price: Number(s.price) } : {}),
          }));
          sizes.forEach((s) => {
            if (s.action === "add" || s.action === "update") {
              (s.files ?? []).slice(0, 3).forEach((file) => {
                formData.append(s.id, file);
              });
            }
          });
        }

        formData.append("data", JSON.stringify(payload));

        return {
          url: `/products/${productId}`,
          method: "PATCH",
          body: formData,
        };
      },
      transformResponse: (res: ApiResponse<RawProduct>) =>
        normalizeProduct(res.data),
      invalidatesTags: ["Product", "Category", "CategoryTree"],
    }),

    deleteProduct: builder.mutation<ApiProduct, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Product", "Category", "CategoryTree"],
    }),

    deleteProductSize: builder.mutation<ApiProductSize, string>({
      query: (sizeId) => ({
        url: `/products/size/${sizeId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Product"],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetPaginatedProductsQuery,
  useGetProductByIdQuery,
  useGetProductsByCategoryQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useDeleteProductSizeMutation,
} = productApi;
