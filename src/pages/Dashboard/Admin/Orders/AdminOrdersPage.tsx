import React, { useMemo, useState } from "react";
import { Eye, Loader2, Search } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  ALLOWED_ORDER_PAYMENT_TRANSITIONS,
  ALLOWED_ORDER_TRANSITIONS,
  ApiOrder,
  OrderPaymentStatus,
  OrderStatus,
  useGetAllOrdersQuery,
  useUpdateOrderPaymentStatusMutation,
  useUpdateOrderStatusMutation,
} from "@/store/features/order/orderApi";
import { OrderInspectorSheet } from "./OrderInspectorSheet";

const STATUS_TABS: Array<"ALL" | OrderStatus> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const orderStatusVariant = (
  status: OrderStatus,
): "success" | "warning" | "destructive" | "secondary" | "outline" => {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "PENDING":
    case "PROCESSING":
      return "warning";
    case "CANCELLED":
      return "destructive";
    case "CONFIRMED":
    case "SHIPPED":
    case "OUT_FOR_DELIVERY":
      return "secondary";
    default:
      return "outline";
  }
};

const paymentStatusVariant = (
  status: OrderPaymentStatus,
): "success" | "warning" | "destructive" | "outline" => {
  switch (status) {
    case "PAID":
      return "success";
    case "UNPAID":
    case "PENDING":
      return "warning";
    case "FAILED":
    case "CANCELLED":
      return "destructive";
    case "PARTIALLY_REFUNDED":
    case "REFUNDED":
    default:
      return "outline";
  }
};

const AdminOrdersPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [statusTab, setStatusTab] = useState<"ALL" | OrderStatus>("ALL");
  const [paymentFilter, setPaymentFilter] = useState<
    "ALL" | OrderPaymentStatus
  >("ALL");
  const [search, setSearch] = useState("");
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [inspectTarget, setInspectTarget] = useState<ApiOrder | null>(null);

  const {
    data: ordersRes,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAllOrdersQuery({
    page,
    limit: 10,
    status: statusTab === "ALL" ? undefined : statusTab,
    paymentStatus: paymentFilter === "ALL" ? undefined : paymentFilter,
  });

  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [updateOrderPaymentStatus] = useUpdateOrderPaymentStatusMutation();

  const orders = useMemo(() => ordersRes?.data ?? [], [ordersRes]);
  const meta = ordersRes?.meta ?? { page: 1, limit: 10, total: 0, totalPage: 1 };

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return orders;
    return orders.filter(
      (order) =>
        order.id.toLowerCase().includes(query) ||
        order.fullName.toLowerCase().includes(query) ||
        order.phone.toLowerCase().includes(query) ||
        order.district.toLowerCase().includes(query),
    );
  }, [orders, search]);

  const paidRevenue = orders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.total, 0);
  const activeCount = orders.filter(
    (o) =>
      o.status === "PENDING" ||
      o.status === "CONFIRMED" ||
      o.status === "PROCESSING",
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "DELIVERED").length;

  const handleStatusUpdate = async (orderId: string, status: OrderStatus) => {
    setMutationError(null);
    try {
      await updateOrderStatus({ orderId, status }).unwrap();
    } catch (err) {
      setMutationError(
        extractApiErrorMessage(err, "Failed to update order status."),
      );
    }
  };

  const handlePaymentUpdate = async (
    orderId: string,
    paymentStatus: OrderPaymentStatus,
  ) => {
    setMutationError(null);
    try {
      await updateOrderPaymentStatus({ orderId, paymentStatus }).unwrap();
    } catch (err) {
      setMutationError(
        extractApiErrorMessage(err, "Failed to update payment status."),
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Order Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor live customer orders, inspect delivery addresses, and step
            fulfillment &amp; payment statuses.
          </p>
        </div>

        <RefreshButton
          onRefresh={refetch}
          isFetching={isFetching}
          title="Refresh orders"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Orders</CardDescription>
            <CardTitle className="text-3xl">{meta.total}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Matching current query filters
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Paid Revenue (Page)</CardDescription>
            <CardTitle className="text-3xl text-primary">
              ৳{paidRevenue.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Orders with PAID status
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>In Progress (Page)</CardDescription>
            <CardTitle className="text-3xl">{activeCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Pending, confirmed, or processing
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Delivered (Page)</CardDescription>
            <CardTitle className="text-3xl">{deliveredCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Completed nursery deliveries
          </CardContent>
        </Card>
      </div>

      {(isError || mutationError) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <span>
            {mutationError ||
              extractApiErrorMessage(
                error,
                "Could not load orders from backend.",
              )}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setMutationError(null);
              void refetch();
            }}
          >
            Refresh
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="space-y-4 pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, phone, district, order ID..."
                className="h-10 pl-9 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <Select
              value={paymentFilter}
              onValueChange={(val) => {
                setPage(1);
                setPaymentFilter(val as "ALL" | OrderPaymentStatus);
              }}
            >
              <SelectTrigger className="w-full sm:w-52">
                <SelectValue placeholder="Payment status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Payment Statuses</SelectItem>
                <SelectItem value="UNPAID">UNPAID</SelectItem>
                <SelectItem value="PENDING">PENDING</SelectItem>
                <SelectItem value="PAID">PAID</SelectItem>
                <SelectItem value="FAILED">FAILED</SelectItem>
                <SelectItem value="PARTIALLY_REFUNDED">
                  PARTIALLY_REFUNDED
                </SelectItem>
                <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                <SelectItem value="CANCELLED">CANCELLED</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Tabs
            value={statusTab}
            onValueChange={(val) => {
              setPage(1);
              setStatusTab(val as "ALL" | OrderStatus);
            }}
          >
            <TabsList className="h-auto flex-wrap justify-start gap-1">
              {STATUS_TABS.map((tab) => (
                <TabsTrigger key={tab} value={tab} className="text-xs">
                  {tab === "ALL" ? "ALL" : tab.replace(/_/g, " ")}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              Loading orders from backend...
            </div>
          ) : (
            <div className="rounded-xl border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items &amp; Method</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Fulfillment</TableHead>
                    <TableHead className="text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-10 text-center text-muted-foreground"
                      >
                        No orders found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => {
                      const nextStatuses =
                        ALLOWED_ORDER_TRANSITIONS[order.status] ?? [];
                      const nextPayments =
                        ALLOWED_ORDER_PAYMENT_TRANSITIONS[
                          order.paymentStatus
                        ] ?? [];

                      return (
                        <TableRow key={order.id}>
                          <TableCell>
                            <div>
                              <p className="font-mono text-xs font-semibold text-foreground">
                                #{order.id.slice(0, 8)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="min-w-0">
                              <p className="font-medium text-foreground">
                                {order.fullName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {order.phone} · {order.district}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {order.items.reduce((s, i) => s + i.quantity, 0)}{" "}
                            items · {order.paymentMethod}
                          </TableCell>
                          <TableCell className="font-semibold text-primary">
                            ৳{order.total.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1.5">
                              <Badge
                                variant={paymentStatusVariant(
                                  order.paymentStatus,
                                )}
                                className="w-fit"
                              >
                                {order.paymentStatus}
                              </Badge>
                              {nextPayments.length > 0 && (
                                <Select
                                  value={order.paymentStatus}
                                  onValueChange={(val) =>
                                    void handlePaymentUpdate(
                                      order.id,
                                      val as OrderPaymentStatus,
                                    )
                                  }
                                >
                                  <SelectTrigger className="h-7 w-32 text-[11px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value={order.paymentStatus}>
                                      {order.paymentStatus}
                                    </SelectItem>
                                    {nextPayments.map((pst) => (
                                      <SelectItem key={pst} value={pst}>
                                        → {pst}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1.5">
                              <Badge
                                variant={orderStatusVariant(order.status)}
                                className="w-fit"
                              >
                                {order.status}
                              </Badge>
                              {nextStatuses.length > 0 && (
                                <Select
                                  value={order.status}
                                  onValueChange={(val) =>
                                    void handleStatusUpdate(
                                      order.id,
                                      val as OrderStatus,
                                    )
                                  }
                                >
                                  <SelectTrigger className="h-7 w-36 text-[11px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value={order.status}>
                                      {order.status}
                                    </SelectItem>
                                    {nextStatuses.map((st) => (
                                      <SelectItem key={st} value={st}>
                                        → {st}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setInspectTarget(order)}
                              title="Inspect order"
                              className="h-8 w-8"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {meta.totalPage > 1 && (
            <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
              <span>
                Page {meta.page} of {meta.totalPage} ({meta.total} total)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <OrderInspectorSheet
        order={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => !open && setInspectTarget(null)}
      />
    </div>
  );
};

export default AdminOrdersPage;
