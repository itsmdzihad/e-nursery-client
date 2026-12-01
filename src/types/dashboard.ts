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

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type OrderPaymentStatus = "UNPAID" | "PAID" | "FAILED" | "REFUNDED";

export type PaymentMethod =
  | "SSLCOMMERZ"
  | "BKASH"
  | "CARD"
  | "CASH_ON_DELIVERY";

export interface OrderShippingAddress {
  label: string;
  fullName: string;
  phone: string;
  country: string;
  division: string;
  district: string;
  upazila: string;
  area: string;
  addressLine: string;
  postalCode: string;
}

export interface AdminOrderItem {
  id: string;
  productName: string;
  sizeName: string;
  image: string;
  quantity: number;
  unitPrice: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: OrderShippingAddress;
  items: AdminOrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: OrderPaymentStatus;
  status: OrderStatus;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export interface PaymentHistoryEntry {
  id: string;
  status: PaymentStatus;
  note: string;
  timestamp: string;
}

export interface PaymentRefundInfo {
  id: string;
  amount: number;
  reason: string;
  status: "PROCESSED" | "PENDING";
  refundedAt: string;
}

export interface AdminPayment {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  transactionId: string;
  gatewayRef: string;
  status: PaymentStatus;
  refund: PaymentRefundInfo | null;
  history: PaymentHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export type UserRole = "ADMIN" | "CUSTOMER";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isVerified: boolean;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserFormValues {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isVerified: boolean;
}

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role: UserRole;
  isVerified: boolean;
  lowStockThreshold: number;
  emailOrderAlerts: boolean;
  emailPaymentAlerts: boolean;
  updatedAt: string;
}

