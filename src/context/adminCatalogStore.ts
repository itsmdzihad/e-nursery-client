import { createContext, useContext } from "react";
import {
  AdminOrder,
  AdminPayment,
  AdminProfile,
  AdminUser,
  OrderPaymentStatus,
  OrderStatus,
  PaymentStatus,
  UserFormValues,
  UserRole,
} from "@/types/dashboard";

export interface AdminCatalogContextValue {
  orders: AdminOrder[];
  payments: AdminPayment[];
  users: AdminUser[];
  adminProfile: AdminProfile;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderPaymentStatus: (
    orderId: string,
    paymentStatus: OrderPaymentStatus,
  ) => void;
  updatePaymentStatus: (
    paymentId: string,
    status: PaymentStatus,
    note?: string,
  ) => void;
  refundPayment: (paymentId: string, amount: number, reason: string) => void;
  updateUser: (userId: string, values: UserFormValues) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  updateUserVerification: (userId: string, isVerified: boolean) => void;
  deleteUser: (userId: string) => void;
  updateAdminProfile: (
    values: Partial<Omit<AdminProfile, "updatedAt">>,
  ) => void;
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
