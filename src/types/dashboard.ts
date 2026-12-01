export type DashboardRole = "admin" | "customer";

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryTreeNode extends AdminCategory {
  depth: number;
  directProductCount: number;
  totalProductCount: number;
  childrenCount: number;
  children: CategoryTreeNode[];
}

export interface CategoryFormValues {
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: string | null;
  isActive: boolean;
}

export interface AdminProductSize {
  id: string;
  name: string;
  images: string[];
  quantity: number;
  price: number;
}

export interface AdminProduct {
  id: string;
  name: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string | null;
  sizes: AdminProductSize[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductFormValues {
  name: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string | null;
  sizes: AdminProductSize[];
}
