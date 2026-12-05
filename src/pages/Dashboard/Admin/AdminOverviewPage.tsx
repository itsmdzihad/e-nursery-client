import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CreditCard,
  FolderTree,
  Package,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { RefreshButton } from "@/components/dashboard/RefreshButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetCategoriesQuery } from "@/store/features/catalog/categoryApi";
import { useGetProductsQuery } from "@/store/features/catalog/productApi";
import {
  OrderStatus,
  useGetAllOrdersQuery,
} from "@/store/features/order/orderApi";
import { useGetAllPaymentsQuery } from "@/store/features/payment/paymentApi";
import { selectAdminPreferences } from "@/store/features/preferences/preferencesSlice";
import { useGetAllUsersQuery } from "@/store/features/user/userApi";
import { useAppSelector } from "@/store/hooks";

const ORDER_PIPELINE: Array<{
  status: OrderStatus;
  label: string;
  barClass: string;
}> = [
  { status: "PENDING", label: "Pending", barClass: "bg-amber-500" },
  { status: "CONFIRMED", label: "Confirmed", barClass: "bg-sky-500" },
  { status: "PROCESSING", label: "Processing", barClass: "bg-indigo-500" },
  { status: "SHIPPED", label: "Shipped", barClass: "bg-teal-500" },
  {
    status: "OUT_FOR_DELIVERY",
    label: "Out for Delivery",
    barClass: "bg-lime-500",
  },
  { status: "DELIVERED", label: "Delivered", barClass: "bg-emerald-500" },
  { status: "CANCELLED", label: "Cancelled", barClass: "bg-rose-500" },
];

const AdminOverviewPage: React.FC = () => {
  const { lowStockThreshold } = useAppSelector(selectAdminPreferences);

  const {
    data: categories = [],
    isLoading: loadingCategories,
    isFetching: fetchingCategories,
    refetch: refetchCategories,
  } = useGetCategoriesQuery();
  const {
    data: products = [],
    isLoading: loadingProducts,
    isFetching: fetchingProducts,
    refetch: refetchProducts,
  } = useGetProductsQuery();
  const {
    data: ordersRes,
    isLoading: loadingOrders,
    isFetching: fetchingOrders,
    refetch: refetchOrders,
  } = useGetAllOrdersQuery({ page: 1, limit: 100 });
  const {
    data: paymentsRes,
    isLoading: loadingPayments,
    isFetching: fetchingPayments,
    refetch: refetchPayments,
  } = useGetAllPaymentsQuery({ page: 1, limit: 100 });
  const {
    data: usersRes,
    isLoading: loadingUsers,
    isFetching: fetchingUsers,
    refetch: refetchUsers,
  } = useGetAllUsersQuery({ page: 1, limit: 100 });

  const isInitialLoading =
    loadingCategories ||
    loadingProducts ||
    loadingOrders ||
    loadingPayments ||
    loadingUsers;

  const isRefreshing =
    fetchingCategories ||
    fetchingProducts ||
    fetchingOrders ||
    fetchingPayments ||
    fetchingUsers;

  const handleRefreshAll = async () => {
    await Promise.all([
      refetchCategories(),
      refetchProducts(),
      refetchOrders(),
      refetchPayments(),
      refetchUsers(),
    ]);
  };

  const orders = useMemo(() => ordersRes?.data ?? [], [ordersRes]);
  const payments = useMemo(() => paymentsRes?.data ?? [], [paymentsRes]);
  const users = useMemo(() => usersRes?.data ?? [], [usersRes]);

  const totalOrdersCount = ordersRes?.meta.total ?? orders.length;
  const totalPaymentsCount = paymentsRes?.meta.total ?? payments.length;
  const totalUsersCount = usersRes?.meta.total ?? users.length;

  const rootCount = useMemo(
    () => categories.filter((c) => !c.parentId).length,
    [categories],
  );

  const catalogStats = useMemo(() => {
    let totalVariants = 0;
    let totalStockUnits = 0;
    let totalCatalogValue = 0;
    const lowStockAlerts: Array<{
      productId: string;
      productName: string;
      sizeName: string;
      quantity: number;
    }> = [];

    products.forEach((product) => {
      product.sizes.forEach((size) => {
        totalVariants += 1;
        totalStockUnits += size.quantity;
        totalCatalogValue += size.price * size.quantity;
        if (size.quantity <= lowStockThreshold) {
          lowStockAlerts.push({
            productId: product.id,
            productName: product.name,
            sizeName: size.name,
            quantity: size.quantity,
          });
        }
      });
    });

    lowStockAlerts.sort((a, b) => a.quantity - b.quantity);

    return {
      totalVariants,
      totalStockUnits,
      totalCatalogValue,
      lowStockAlerts,
    };
  }, [products, lowStockThreshold]);

  const orderAnalytics = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      PENDING: 0,
      CONFIRMED: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      OUT_FOR_DELIVERY: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };
    let grossOrderValue = 0;

    orders.forEach((order) => {
      counts[order.status] = (counts[order.status] ?? 0) + 1;
      if (order.status !== "CANCELLED") {
        grossOrderValue += order.total;
      }
    });

    const activeOrders =
      counts.PENDING +
      counts.CONFIRMED +
      counts.PROCESSING +
      counts.SHIPPED +
      counts.OUT_FOR_DELIVERY;
    const nonCancelled = Math.max(orders.length - counts.CANCELLED, 1);
    const avgOrderValue =
      orders.length > 0 ? Math.round(grossOrderValue / nonCancelled) : 0;
    const deliveryRate =
      orders.length > 0
        ? Math.round((counts.DELIVERED / orders.length) * 100)
        : 0;

    return {
      counts,
      activeOrders,
      grossOrderValue,
      avgOrderValue,
      deliveryRate,
    };
  }, [orders]);

  const paymentAnalytics = useMemo(() => {
    let paidRevenue = 0;
    let pendingAmount = 0;
    let onlineVolume = 0;
    let codVolume = 0;
    let paidCount = 0;
    let failedCount = 0;
    let pendingCount = 0;

    payments.forEach((payment) => {
      if (payment.status === "PAID") {
        paidRevenue += payment.amount;
        paidCount += 1;
      } else if (
        payment.status === "PENDING" ||
        payment.status === "UNPAID"
      ) {
        pendingAmount += payment.amount;
        pendingCount += 1;
      } else if (payment.status === "FAILED") {
        failedCount += 1;
      }

      if (payment.method === "COD") {
        codVolume += payment.amount;
      } else {
        onlineVolume += payment.amount;
      }
    });

    const totalMethodVolume = Math.max(onlineVolume + codVolume, 1);
    const onlinePct = Math.round((onlineVolume / totalMethodVolume) * 100);
    const codPct = 100 - onlinePct;
    const collectionRate =
      payments.length > 0 ? Math.round((paidCount / payments.length) * 100) : 0;

    return {
      paidRevenue,
      pendingAmount,
      onlineVolume,
      codVolume,
      onlinePct,
      codPct,
      paidCount,
      failedCount,
      pendingCount,
      collectionRate,
    };
  }, [payments]);

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    categories.forEach((c) => {
      counts.set(c.id, { name: c.name, count: 0 });
    });
    products.forEach((p) => {
      const catId = p.categoryId || "uncategorized";
      const existing = counts.get(catId);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(catId, {
          name: p.category?.name ?? "Uncategorized",
          count: 1,
        });
      }
    });
    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [categories, products]);

  const userAnalytics = useMemo(() => {
    const verified = users.filter((u) => u.isVerified).length;
    const admins = users.filter((u) => u.role === "ADMIN").length;
    const customers = users.length - admins;
    const verificationRate =
      users.length > 0 ? Math.round((verified / users.length) * 100) : 0;
    return { verified, admins, customers, verificationRate };
  }, [users]);

  const donutRadius = 42;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const onlineStroke =
    paymentAnalytics.onlineVolume + paymentAnalytics.codVolume > 0
      ? (paymentAnalytics.onlinePct / 100) * donutCircumference
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Admin Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time analytics across catalog inventory, orders, revenue, and
            customer accounts.
          </p>
        </div>

        <RefreshButton
          onRefresh={handleRefreshAll}
          isFetching={isRefreshing}
          title="Refresh dashboard analytics"
        />
      </div>

      {isInitialLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Card key={`overview-kpi-skel-${idx}`}>
                <CardHeader className="space-y-2 pb-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-8 w-36" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-3.5 w-44" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Card key={`overview-panel-skel-${idx}`}>
                <CardHeader className="space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-3 w-full rounded-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Settled Revenue</span>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-3xl text-primary">
              ৳{paymentAnalytics.paidRevenue.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            AOV: ৳{orderAnalytics.avgOrderValue.toLocaleString()} · Pending: ৳
            {paymentAnalytics.pendingAmount.toLocaleString()}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Orders Pipeline</span>
              <ShoppingBag className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-3xl">{totalOrdersCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {orderAnalytics.activeOrders} active ·{" "}
            {orderAnalytics.deliveryRate}% delivered ·{" "}
            {orderAnalytics.counts.CANCELLED} cancelled
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Inventory &amp; Catalog</span>
              <Package className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-3xl">
              {products.length} Products
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {catalogStats.totalVariants} sizes ·{" "}
            {catalogStats.totalStockUnits.toLocaleString()} units in stock
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Users &amp; Categories</span>
              <Users className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-3xl">{totalUsersCount} Users</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {userAnalytics.verificationRate}% verified · {categories.length}{" "}
            categories ({rootCount} root)
          </CardContent>
        </Card>
      </div>

      {/* Analytics Row 1: Order Pipeline & Revenue Split */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  Order Fulfillment Analytics
                </CardTitle>
                <CardDescription>
                  Status distribution across {orders.length} loaded orders
                </CardDescription>
              </div>
              <Badge variant="outline">
                {orderAnalytics.deliveryRate}% Delivered
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Stacked Pipeline Bar */}
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-secondary">
              {orders.length > 0 &&
                ORDER_PIPELINE.map((item) => {
                  const count = orderAnalytics.counts[item.status];
                  if (count === 0) return null;
                  const widthPct = (count / orders.length) * 100;
                  return (
                    <div
                      key={item.status}
                      style={{ width: `${widthPct}%` }}
                      className={`${item.barClass} transition-all`}
                      title={`${item.label}: ${count}`}
                    />
                  );
                })}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {ORDER_PIPELINE.map((item) => {
                const count = orderAnalytics.counts[item.status];
                const pct =
                  orders.length > 0
                    ? Math.round((count / orders.length) * 100)
                    : 0;
                return (
                  <div
                    key={item.status}
                    className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${item.barClass}`}
                      />
                      {item.label}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      <strong className="text-foreground">{count}</strong> ({pct}
                      %)
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CreditCard className="h-4 w-4 text-primary" />
                  Payment &amp; Revenue Breakdown
                </CardTitle>
                <CardDescription>
                  Online gateway vs Cash on Delivery &amp; collection health
                </CardDescription>
              </div>
              <Badge variant="success">
                {paymentAnalytics.collectionRate}% Paid
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              {/* SVG Donut Chart */}
              <div className="relative grid shrink-0 place-items-center">
                <svg className="h-32 w-32 -rotate-90" viewBox="0 0 110 110">
                  <circle
                    cx="55"
                    cy="55"
                    r={donutRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="14"
                    className="text-secondary"
                  />
                  {paymentAnalytics.codVolume > 0 && (
                    <circle
                      cx="55"
                      cy="55"
                      r={donutRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="14"
                      strokeDasharray={`${donutCircumference} ${donutCircumference}`}
                      className="text-amber-500/80"
                    />
                  )}
                  {onlineStroke > 0 && (
                    <circle
                      cx="55"
                      cy="55"
                      r={donutRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="14"
                      strokeDasharray={`${onlineStroke} ${donutCircumference}`}
                      strokeLinecap="round"
                      className="text-primary"
                    />
                  )}
                </svg>
                <div className="absolute text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Online
                  </p>
                  <p className="text-lg font-bold text-primary">
                    {paymentAnalytics.onlineVolume + paymentAnalytics.codVolume >
                    0
                      ? `${paymentAnalytics.onlinePct}%`
                      : "0%"}
                  </p>
                </div>
              </div>

              <div className="w-full flex-1 space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                    Online / SSLCommerz
                  </span>
                  <span className="font-semibold">
                    ৳{paymentAnalytics.onlineVolume.toLocaleString()} (
                    {paymentAnalytics.onlineVolume + paymentAnalytics.codVolume >
                    0
                      ? paymentAnalytics.onlinePct
                      : 0}
                    %)
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    Cash on Delivery (COD)
                  </span>
                  <span className="font-semibold">
                    ৳{paymentAnalytics.codVolume.toLocaleString()} (
                    {paymentAnalytics.onlineVolume + paymentAnalytics.codVolume >
                    0
                      ? paymentAnalytics.codPct
                      : 0}
                    %)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-lg bg-secondary/50 p-2">
                    <p className="text-muted-foreground">Paid</p>
                    <p className="text-sm font-bold text-primary">
                      {paymentAnalytics.paidCount}
                    </p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-2">
                    <p className="text-muted-foreground">Pending</p>
                    <p className="text-sm font-bold">
                      {paymentAnalytics.pendingCount}
                    </p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-2">
                    <p className="text-muted-foreground">Failed</p>
                    <p className="text-sm font-bold text-destructive">
                      {paymentAnalytics.failedCount}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Row 2: Category & Stock Health + User & Recent Activity */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FolderTree className="h-4 w-4 text-primary" />
                  Category Coverage &amp; Low-Stock Alerts
                </CardTitle>
                <CardDescription>
                  Catalog stock value: ৳
                  {catalogStats.totalCatalogValue.toLocaleString()} · Alert
                  threshold ≤ {lowStockThreshold}
                </CardDescription>
              </div>
              {catalogStats.lowStockAlerts.length > 0 && (
                <Badge variant="warning" className="gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {catalogStats.lowStockAlerts.length} Low
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {categoryBreakdown.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No categories loaded yet.
                </p>
              ) : (
                categoryBreakdown.map((cat) => {
                  const pct =
                    products.length > 0
                      ? Math.round((cat.count / products.length) * 100)
                      : 0;
                  return (
                    <div key={cat.name} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="truncate font-medium">{cat.name}</span>
                        <span className="text-muted-foreground">
                          {cat.count} products ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          style={{ width: `${Math.max(pct, cat.count > 0 ? 6 : 0)}%` }}
                          className="h-full rounded-full bg-primary transition-all"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {catalogStats.lowStockAlerts.length > 0 && (
              <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Variants Needing Restock
                  </span>
                  <Link
                    to="/dashboard/admin/products"
                    className="text-primary hover:underline"
                  >
                    Manage Stock
                  </Link>
                </div>
                <div className="space-y-1.5">
                  {catalogStats.lowStockAlerts.slice(0, 4).map((alert) => (
                    <div
                      key={`${alert.productId}-${alert.sizeName}`}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="truncate">
                        {alert.productName}{" "}
                        <span className="text-muted-foreground">
                          ({alert.sizeName})
                        </span>
                      </span>
                      <Badge
                        variant={
                          alert.quantity === 0 ? "destructive" : "warning"
                        }
                        className="px-2 py-0 text-[10px]"
                      >
                        {alert.quantity === 0
                          ? "Out of stock"
                          : `${alert.quantity} left`}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-4 w-4 text-primary" />
              User Accounts &amp; Recent Orders
            </CardTitle>
            <CardDescription>
              Customer verification ratio and newest incoming orders
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg border border-border/70 p-2.5">
                <p className="text-muted-foreground">Customers</p>
                <p className="text-lg font-bold">{userAnalytics.customers}</p>
              </div>
              <div className="rounded-lg border border-border/70 p-2.5">
                <p className="text-muted-foreground">Admins</p>
                <p className="text-lg font-bold">{userAnalytics.admins}</p>
              </div>
              <div className="rounded-lg border border-border/70 p-2.5">
                <p className="text-muted-foreground">Verified</p>
                <p className="text-lg font-bold text-primary">
                  {userAnalytics.verified}/{users.length}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span>Latest Orders</span>
                <Link
                  to="/dashboard/admin/orders"
                  className="text-primary hover:underline"
                >
                  View All
                </Link>
              </div>
              {orders.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No orders recorded yet.
                </p>
              ) : (
                orders.slice(0, 4).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border/70 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{order.fullName}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {order.items.length} item(s) · {order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-bold text-primary">
                        ৳{order.total.toLocaleString()}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <FolderTree className="h-5 w-5" />
              </div>
              <Badge variant="secondary">{categories.length} categories</Badge>
            </div>
            <CardTitle className="pt-2 text-xl">Category Management</CardTitle>
            <CardDescription>
              Tree hierarchy, root collections, slug availability, move
              hierarchy, and subcategory product inspection.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full gap-2">
              <Link to="/dashboard/admin/categories">
                Open Categories
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <Package className="h-5 w-5" />
              </div>
              <Badge variant="secondary">{products.length} products</Badge>
            </div>
            <CardTitle className="pt-2 text-xl">Product Management</CardTitle>
            <CardDescription>
              Create and edit nursery products with PC image uploads, category
              links, and per-size pricing &amp; stock.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full gap-2">
              <Link to="/dashboard/admin/products">
                Open Products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Orders",
            to: "/dashboard/admin/orders",
            icon: ShoppingBag,
            note: "Track order pipeline, shipping address, and status updates",
            count: `${totalOrdersCount} orders`,
          },
          {
            title: "Payments",
            to: "/dashboard/admin/payments",
            icon: CreditCard,
            note: "Review transactions, gateway attempts, and refund records",
            count: `${totalPaymentsCount} transactions`,
          },
          {
            title: "Users",
            to: "/dashboard/admin/users",
            icon: Users,
            note: "Search by email, update roles, and toggle verification",
            count: `${totalUsersCount} accounts`,
          },
        ].map((mod) => {
          const Icon = mod.icon;
          return (
            <Card key={mod.to} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge variant="secondary">{mod.count}</Badge>
                </div>
                <CardTitle className="pt-2 text-lg">{mod.title}</CardTitle>
                <CardDescription>{mod.note}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full gap-2">
                  <Link to={mod.to}>
                    Open {mod.title}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
};

export default AdminOverviewPage;
