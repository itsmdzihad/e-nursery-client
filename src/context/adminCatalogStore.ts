import { createContext, useContext } from "react";
import {
  AdminCategory,
  AdminProduct,
  CategoryFormValues,
  CategoryTreeNode,
  ProductFormValues,
} from "@/types/dashboard";

export interface AdminCatalogContextValue {
  categories: AdminCategory[];
  products: AdminProduct[];
  categoryTree: CategoryTreeNode[];
  rootCategories: AdminCategory[];
  categoryById: Record<string, AdminCategory>;
  getCategoryPath: (categoryId: string | null) => AdminCategory[];
  getDescendantIds: (categoryId: string) => string[];
  getValidParentOptions: (excludeCategoryId?: string | null) => AdminCategory[];
  checkSlugAvailable: (slug: string, excludeId?: string | null) => boolean;
  getCategoryDirectProductCount: (categoryId: string) => number;
  getCategoryTotalProductCount: (categoryId: string) => number;
  getCategoryChildren: (categoryId: string) => AdminCategory[];
  getProductsByCategory: (
    categoryId: string,
    includeSubcategories: boolean,
  ) => AdminProduct[];
  createCategory: (values: CategoryFormValues) => AdminCategory;
  updateCategory: (id: string, values: CategoryFormValues) => void;
  moveCategory: (id: string, parentId: string | null) => void;
  deleteCategory: (id: string) => void;
  createProduct: (values: ProductFormValues) => AdminProduct;
  updateProduct: (id: string, values: ProductFormValues) => void;
  deleteProduct: (id: string) => void;
  deleteProductSize: (productId: string, sizeId: string) => void;
}

export const AdminCatalogContext =
  createContext<AdminCatalogContextValue | null>(null);

export const useAdminCatalog = () => {
  const ctx = useContext(AdminCatalogContext);
  if (!ctx) {
    throw new Error("useAdminCatalog must be used inside AdminCatalogProvider");
  }
  return ctx;
};
