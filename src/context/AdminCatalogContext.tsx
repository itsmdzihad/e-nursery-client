import React, { useMemo, useState } from "react";
import {
  initialAdminCategories,
  initialAdminOrders,
  initialAdminPayments,
  initialAdminProducts,
  initialAdminUsers,
} from "@/data/mockDashboardData";
import { slugifyCategoryName } from "@/lib/utils";
import {
  AdminCategory,
  AdminOrder,
  AdminPayment,
  AdminProduct,
  AdminProfile,
  AdminUser,
  CategoryFormValues,
  CategoryTreeNode,
  OrderPaymentStatus,
  OrderStatus,
  PaymentStatus,
  ProductFormValues,
  UserFormValues,
  UserRole,
} from "@/types/dashboard";
import {
  AdminCatalogContext,
  AdminCatalogContextValue,
} from "./adminCatalogStore";

const createUuid = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
};

export const AdminCatalogProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [categories, setCategories] = useState<AdminCategory[]>(
    initialAdminCategories,
  );
  const [products, setProducts] = useState<AdminProduct[]>(
    initialAdminProducts,
  );
  const [orders, setOrders] = useState<AdminOrder[]>(initialAdminOrders);
  const [payments, setPayments] =
    useState<AdminPayment[]>(initialAdminPayments);
  const [users, setUsers] = useState<AdminUser[]>(initialAdminUsers);
  const [adminProfile, setAdminProfile] = useState<AdminProfile>({
    id: "usr-admin-1",
    name: "Md Zihad",
    email: "mdzihad2244@gmail.com",
    phone: "01812345678",
    avatar: "",
    role: "ADMIN",
    isVerified: true,
    lowStockThreshold: 5,
    emailOrderAlerts: true,
    emailPaymentAlerts: true,
    updatedAt: "2026-11-28T10:00:00Z",
  });

  const categoryById = useMemo(() => {
    const map: Record<string, AdminCategory> = {};
    for (const category of categories) {
      map[category.id] = category;
    }
    return map;
  }, [categories]);

  const rootCategories = useMemo(
    () => categories.filter((c) => c.parentId === null),
    [categories],
  );

  const getDescendantIds = (categoryId: string): string[] => {
    const visited = new Set<string>();
    const stack = [categoryId];
    const descendants: string[] = [];

    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const cat of categories) {
        if (cat.parentId === current && !visited.has(cat.id)) {
          visited.add(cat.id);
          descendants.push(cat.id);
          stack.push(cat.id);
        }
      }
    }

    return descendants;
  };

  const getCategoryPath = (categoryId: string | null): AdminCategory[] => {
    if (!categoryId) return [];
    const path: AdminCategory[] = [];
    const seen = new Set<string>();
    let currentId: string | null = categoryId;

    while (currentId && categoryById[currentId] && !seen.has(currentId)) {
      seen.add(currentId);
      const node: AdminCategory = categoryById[currentId];
      path.unshift(node);
      currentId = node.parentId;
    }

    return path;
  };

  const getValidParentOptions = (excludeCategoryId?: string | null) => {
    if (!excludeCategoryId) return categories;
    const blocked = new Set([
      excludeCategoryId,
      ...getDescendantIds(excludeCategoryId),
    ]);
    return categories.filter((c) => !blocked.has(c.id));
  };

  const checkSlugAvailable = (slug: string, excludeId?: string | null) => {
    const normalized = slugifyCategoryName(slug);
    if (!normalized) return false;
    return !categories.some(
      (c) => c.slug.toLowerCase() === normalized && c.id !== excludeId,
    );
  };

  const getCategoryDirectProductCount = (categoryId: string) =>
    products.filter((p) => p.categoryId === categoryId).length;

  const getCategoryTotalProductCount = (categoryId: string) => {
    const ids = new Set([categoryId, ...getDescendantIds(categoryId)]);
    return products.filter((p) => p.categoryId && ids.has(p.categoryId)).length;
  };

  const getCategoryChildren = (categoryId: string) =>
    categories.filter((c) => c.parentId === categoryId);

  const getProductsByCategory = (
    categoryId: string,
    includeSubcategories: boolean,
  ) => {
    const allowedIds = includeSubcategories
      ? new Set([categoryId, ...getDescendantIds(categoryId)])
      : new Set([categoryId]);
    return products.filter((p) => p.categoryId && allowedIds.has(p.categoryId));
  };

  const categoryTree = useMemo<CategoryTreeNode[]>(() => {
    const buildNode = (
      category: AdminCategory,
      depth: number,
      visited: Set<string>,
    ): CategoryTreeNode => {
      visited.add(category.id);
      const childCats = categories.filter(
        (c) => c.parentId === category.id && !visited.has(c.id),
      );
      const childNodes = childCats.map((child) =>
        buildNode(child, depth + 1, new Set(visited)),
      );
      const directProductCount = products.filter(
        (p) => p.categoryId === category.id,
      ).length;
      const totalProductCount =
        directProductCount +
        childNodes.reduce((sum, node) => sum + node.totalProductCount, 0);

      return {
        ...category,
        depth,
        directProductCount,
        totalProductCount,
        childrenCount: childCats.length,
        children: childNodes,
      };
    };

    return categories
      .filter((c) => c.parentId === null || !categoryById[c.parentId])
      .map((root) => buildNode(root, 0, new Set()));
  }, [categories, products, categoryById]);

  const createCategory = (values: CategoryFormValues): AdminCategory => {
    const now = new Date().toISOString();
    const created: AdminCategory = {
      id: createUuid(),
      name: values.name.trim(),
      slug: slugifyCategoryName(values.slug || values.name),
      description: values.description.trim(),
      image: values.image.trim(),
      parentId: values.parentId || null,
      isActive: values.isActive,
      createdAt: now,
      updatedAt: now,
    };
    setCategories((prev) => [created, ...prev]);
    return created;
  };

  const updateCategory = (id: string, values: CategoryFormValues) => {
    const now = new Date().toISOString();
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === id
          ? {
              ...cat,
              name: values.name.trim(),
              slug: slugifyCategoryName(values.slug || values.name),
              description: values.description.trim(),
              image: values.image.trim(),
              parentId: values.parentId || null,
              isActive: values.isActive,
              updatedAt: now,
            }
          : cat,
      ),
    );
  };

  const moveCategory = (id: string, parentId: string | null) => {
    const blocked = new Set([id, ...getDescendantIds(id)]);
    if (parentId && blocked.has(parentId)) return;

    const now = new Date().toISOString();
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === id
          ? { ...cat, parentId: parentId || null, updatedAt: now }
          : cat,
      ),
    );
  };

  const deleteCategory = (id: string) => {
    const target = categoryById[id];
    const fallbackParentId = target?.parentId ?? null;
    const now = new Date().toISOString();

    setCategories((prev) =>
      prev
        .filter((cat) => cat.id !== id)
        .map((cat) =>
          cat.parentId === id
            ? { ...cat, parentId: fallbackParentId, updatedAt: now }
            : cat,
        ),
    );

    setProducts((prev) =>
      prev.map((prod) =>
        prod.categoryId === id
          ? { ...prod, categoryId: fallbackParentId, updatedAt: now }
          : prod,
      ),
    );
  };

  const createProduct = (values: ProductFormValues): AdminProduct => {
    const now = new Date().toISOString();
    const created: AdminProduct = {
      id: createUuid(),
      name: values.name.trim(),
      description: values.description.trim(),
      images: values.images.filter((url) => url.trim().length > 0),
      price: Number(values.price) || 0,
      categoryId: values.categoryId || null,
      sizes: values.sizes.map((size) => ({
        ...size,
        id: size.id || createUuid(),
        name: size.name.trim(),
        quantity: Math.max(0, Number(size.quantity) || 0),
        price: Math.max(0, Number(size.price) || 0),
        images: size.images.filter((url) => url.trim().length > 0),
      })),
      createdAt: now,
      updatedAt: now,
    };
    setProducts((prev) => [created, ...prev]);
    return created;
  };

  const updateProduct = (id: string, values: ProductFormValues) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === id
          ? {
              ...prod,
              name: values.name.trim(),
              description: values.description.trim(),
              images: values.images.filter((url) => url.trim().length > 0),
              price: Number(values.price) || 0,
              categoryId: values.categoryId || null,
              sizes: values.sizes.map((size) => ({
                ...size,
                id: size.id || createUuid(),
                name: size.name.trim(),
                quantity: Math.max(0, Number(size.quantity) || 0),
                price: Math.max(0, Number(size.price) || 0),
                images: size.images.filter((url) => url.trim().length > 0),
              })),
              updatedAt: now,
            }
          : prod,
      ),
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((prod) => prod.id !== id));
  };

  const deleteProductSize = (productId: string, sizeId: string) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === productId
          ? {
              ...prod,
              sizes: prod.sizes.filter((size) => size.id !== sizeId),
              updatedAt: now,
            }
          : prod,
      ),
    );
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId ? { ...ord, status, updatedAt: now } : ord,
      ),
    );
  };

  const updateOrderPaymentStatus = (
    orderId: string,
    paymentStatus: OrderPaymentStatus,
  ) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId ? { ...ord, paymentStatus, updatedAt: now } : ord,
      ),
    );
  };

  const updatePaymentStatus = (
    paymentId: string,
    status: PaymentStatus,
    note?: string,
  ) => {
    const now = new Date().toISOString();
    setPayments((prev) =>
      prev.map((pay) =>
        pay.id === paymentId
          ? {
              ...pay,
              status,
              updatedAt: now,
              history: [
                ...pay.history,
                {
                  id: createUuid(),
                  status,
                  note: note?.trim() || `Admin updated payment status to ${status}`,
                  timestamp: now,
                },
              ],
            }
          : pay,
      ),
    );
  };

  const refundPayment = (
    paymentId: string,
    amount: number,
    reason: string,
  ) => {
    const now = new Date().toISOString();
    const target = payments.find((p) => p.id === paymentId);
    const safeAmount = Math.max(0, Math.min(amount, target?.amount ?? amount));

    setPayments((prev) =>
      prev.map((pay) =>
        pay.id === paymentId
          ? {
              ...pay,
              status: "REFUNDED",
              updatedAt: now,
              refund: {
                id: createUuid(),
                amount: safeAmount,
                reason: reason.trim() || "Refund issued by admin",
                status: "PROCESSED",
                refundedAt: now,
              },
              history: [
                ...pay.history,
                {
                  id: createUuid(),
                  status: "REFUNDED",
                  note: `Refund of ৳${safeAmount.toLocaleString()} issued: ${reason.trim() || "Admin refund"}`,
                  timestamp: now,
                },
              ],
            }
          : pay,
      ),
    );

    if (target) {
      updateOrderPaymentStatus(target.orderId, "REFUNDED");
    }
  };

  const updateUser = (userId: string, values: UserFormValues) => {
    const now = new Date().toISOString();
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              name: values.name.trim(),
              email: values.email.trim(),
              phone: values.phone.trim(),
              role: values.role,
              isVerified: values.isVerified,
              updatedAt: now,
            }
          : u,
      ),
    );
  };

  const updateUserRole = (userId: string, role: UserRole) => {
    const now = new Date().toISOString();
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role, updatedAt: now } : u)),
    );
  };

  const updateUserVerification = (userId: string, isVerified: boolean) => {
    const now = new Date().toISOString();
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, isVerified, updatedAt: now } : u,
      ),
    );
  };

  const deleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const updateAdminProfile = (
    values: Partial<Omit<AdminProfile, "id" | "role" | "isVerified" | "updatedAt">>,
  ) => {
    const now = new Date().toISOString();
    setAdminProfile((prev) => ({
      ...prev,
      ...values,
      updatedAt: now,
    }));
    setUsers((prev) =>
      prev.map((u) =>
        u.id === adminProfile.id
          ? {
              ...u,
              name: values.name?.trim() ?? u.name,
              email: values.email?.trim() ?? u.email,
              phone: values.phone?.trim() ?? u.phone,
              updatedAt: now,
            }
          : u,
      ),
    );
  };

  const value: AdminCatalogContextValue = {
    categories,
    products,
    orders,
    payments,
    users,
    adminProfile,
    categoryTree,
    rootCategories,
    categoryById,
    getCategoryPath,
    getDescendantIds,
    getValidParentOptions,
    checkSlugAvailable,
    getCategoryDirectProductCount,
    getCategoryTotalProductCount,
    getCategoryChildren,
    getProductsByCategory,
    createCategory,
    updateCategory,
    moveCategory,
    deleteCategory,
    createProduct,
    updateProduct,
    deleteProduct,
    deleteProductSize,
    updateOrderStatus,
    updateOrderPaymentStatus,
    updatePaymentStatus,
    refundPayment,
    updateUser,
    updateUserRole,
    updateUserVerification,
    deleteUser,
    updateAdminProfile,
  };

  return (
    <AdminCatalogContext.Provider value={value}>
      {children}
    </AdminCatalogContext.Provider>
  );
};
