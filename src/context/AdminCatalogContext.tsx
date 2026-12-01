import React, { useState } from "react";
import {
  initialAdminOrders,
  initialAdminPayments,
  initialAdminUsers,
} from "@/data/mockDashboardData";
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
  const [orders, setOrders] = useState<AdminOrder[]>(initialAdminOrders);
  const [payments, setPayments] =
    useState<AdminPayment[]>(initialAdminPayments);
  const [users, setUsers] = useState<AdminUser[]>(initialAdminUsers);
  const [adminProfile, setAdminProfile] = useState<AdminProfile>({
    lowStockThreshold: 5,
    emailOrderAlerts: true,
    emailPaymentAlerts: true,
    updatedAt: new Date().toISOString(),
  });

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
                  note:
                    note?.trim() || `Admin updated payment status to ${status}`,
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
    values: Partial<Omit<AdminProfile, "updatedAt">>,
  ) => {
    const now = new Date().toISOString();
    setAdminProfile((prev) => ({
      ...prev,
      ...values,
      updatedAt: now,
    }));
  };

  const value: AdminCatalogContextValue = {
    orders,
    payments,
    users,
    adminProfile,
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
