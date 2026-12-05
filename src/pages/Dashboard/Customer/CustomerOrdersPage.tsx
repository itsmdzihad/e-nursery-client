import React, { useState } from "react";
import {
  CreditCard,
  Eye,
  Loader2,
  MapPin,
  Package,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { RefreshButton } from "@/components/dashboard/RefreshButton";
import { PaginationBar } from "@/components/shared/PaginationBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  ApiOrder,
  OrderStatus,
  useCancelOrderMutation,
  useGetMyOrdersQuery,
} from "@/store/features/order/orderApi";
import {
  useCreatePaymentMutation,
  useProcessPaymentMutation,
} from "@/store/features/payment/paymentApi";

const STATUS_TABS: Array<"ALL" | OrderStatus> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const CustomerOrdersPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [statusTab, setStatusTab] = useState<"ALL" | OrderStatus>("ALL");
  const [inspectOrder, setInspectOrder] = useState<ApiOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ApiOrder | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data: ordersRes,
    isLoading,
    isFetching,
    refetch,
  } = useGetMyOrdersQuery({
    page,
    limit: 10,
    status: statusTab === "ALL" ? undefined : statusTab,
  });

  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();
  const [createPayment] = useCreatePaymentMutation();
  const [processPayment] = useProcessPaymentMutation();

  const orders = ordersRes?.data ?? [];
  const meta = ordersRes?.meta ?? { page: 1, limit: 10, total: 0, totalPage: 1 };

  const handlePayNow = async (order: ApiOrder) => {
    setActionError(null);
    setPayingOrderId(order.id);
    try {
      const payment = await createPayment(order.id).unwrap();
      const session = await processPayment(payment.id).unwrap();
      if (!session?.url) {
        throw new Error("Payment gateway URL missing.");
      }
      window.location.assign(session.url);
    } catch (err) {
      setActionError(
        extractApiErrorMessage(err, "Unable to initiate SSLCommerz payment."),
      );
      setPayingOrderId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setActionError(null);
    try {
      await cancelOrder({
        orderId: cancelTarget.id,
        reason: cancelReason.trim() || "Cancelled by customer",
      }).unwrap();
      setCancelTarget(null);
      setCancelReason("");
    } catch (err) {
      setActionError(extractApiErrorMessage(err, "Failed to cancel order."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track order progress, inspect items, cancel early orders, or pay
            pending online orders.
          </p>
        </div>
        <RefreshButton
          onRefresh={refetch}
          isFetching={isFetching}
          title="Refresh my orders"
        />
      </div>

      {actionError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {actionError}
        </div>
      )}

      <Card>
        <CardHeader className="space-y-3">
          <Tabs
            value={statusTab}
            onValueChange={(v) => {
              setPage(1);
              setStatusTab(v as "ALL" | OrderStatus);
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
          {isLoading || isFetching ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-5 w-20 rounded-full" />
                      <Skeleton className="h-5 w-24 rounded-full" />
                    </div>
                    <Skeleton className="h-4 w-64" />
                    <Skeleton className="h-3 w-44" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <p className="text-sm text-muted-foreground">
                No orders found for this status filter.
              </p>
              <Button asChild className="mt-4" size="sm">
                <Link to="/products">Shop Plants</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const canPayOnline =
                  order.paymentMethod !== "COD" &&
                  order.status !== "CANCELLED" &&
                  order.paymentStatus !== "PAID" &&
                  order.paymentStatus !== "REFUNDED";
                const canCancel =
                  order.status === "PENDING" || order.status === "CONFIRMED";

                return (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <Badge variant="secondary">{order.status}</Badge>
                        <Badge
                          variant={
                            order.paymentStatus === "PAID"
                              ? "success"
                              : order.paymentStatus === "FAILED"
                                ? "destructive"
                                : "outline"
                          }
                        >
                          {order.paymentStatus} ({order.paymentMethod})
                        </Badge>
                      </div>
                      <p className="text-sm font-semibold">
                        {order.items
                          .map((i) => `${i.productName} (${i.sizeName}) ×${i.quantity}`)
                          .join(", ")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleString()} • Ship to{" "}
                        {order.district}, {order.division}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-2 text-base font-bold text-primary">
                        ৳{order.total.toLocaleString()}
                      </span>

                      {canPayOnline && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={payingOrderId === order.id}
                          onClick={() => void handlePayNow(order)}
                          className="gap-1.5"
                        >
                          {payingOrderId === order.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="h-3.5 w-3.5" />
                          )}
                          Pay Now
                        </Button>
                      )}

                      {canCancel && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setCancelTarget(order);
                            setCancelReason("");
                          }}
                          className="gap-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      )}

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setInspectOrder(order)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <PaginationBar
            page={meta.page}
            totalPages={meta.totalPage}
            totalItems={meta.total}
            isFetching={isFetching}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>

      <Sheet
        open={Boolean(inspectOrder)}
        onOpenChange={(v) => !v && setInspectOrder(null)}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {inspectOrder && (
            <div className="space-y-5">
              <SheetHeader>
                <SheetTitle>Order Details</SheetTitle>
                <SheetDescription className="font-mono text-xs">
                  {inspectOrder.id}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{inspectOrder.status}</Badge>
                <Badge
                  variant={
                    inspectOrder.paymentStatus === "PAID" ? "success" : "outline"
                  }
                >
                  {inspectOrder.paymentStatus} ({inspectOrder.paymentMethod})
                </Badge>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-primary" />
                    Shipping Destination
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-xs">
                  <p className="text-sm font-semibold">{inspectOrder.fullName}</p>
                  <p>{inspectOrder.phone}</p>
                  <p className="text-muted-foreground">
                    {inspectOrder.addressLine}
                    {inspectOrder.area ? `, ${inspectOrder.area}` : ""}
                    {inspectOrder.upazila ? `, ${inspectOrder.upazila}` : ""},{" "}
                    {inspectOrder.district}, {inspectOrder.division}
                  </p>
                </CardContent>
              </Card>

              <div className="space-y-2">
                <p className="text-sm font-semibold">Items</p>
                {inspectOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <Package className="h-4 w-4 text-primary" />
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.sizeName} • ৳{item.price.toLocaleString()} ×{" "}
                          {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold">
                      ৳{item.subtotal.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 rounded-lg border border-border p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>৳{inspectOrder.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span>৳{inspectOrder.deliveryFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-1 font-bold text-primary">
                  <span>Total</span>
                  <span>৳{inspectOrder.total.toLocaleString()}</span>
                </div>
              </div>

              {inspectOrder.cancelReason && (
                <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                  Cancellation reason: {inspectOrder.cancelReason}
                </p>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(v) => !v && setCancelTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Cancel this order and restore variant stock to inventory.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Reason for cancellation (optional)"
            rows={3}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelTarget(null)}
              disabled={isCancelling}
            >
              Keep Order
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isCancelling}
              onClick={() => void handleConfirmCancel()}
              className="gap-2"
            >
              {isCancelling && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm Cancellation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CustomerOrdersPage;
