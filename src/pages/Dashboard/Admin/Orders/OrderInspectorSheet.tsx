import React, { useState } from "react";
import { Loader2, MapPin, Package, Receipt, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  ALLOWED_ORDER_PAYMENT_TRANSITIONS,
  ALLOWED_ORDER_TRANSITIONS,
  ApiOrder,
  OrderPaymentStatus,
  OrderStatus,
  useCancelOrderMutation,
  useGetSingleOrderQuery,
  useUpdateOrderPaymentStatusMutation,
  useUpdateOrderStatusMutation,
} from "@/store/features/order/orderApi";

interface OrderInspectorSheetProps {
  order: ApiOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const OrderInspectorSheet: React.FC<OrderInspectorSheetProps> = ({
  order,
  open,
  onOpenChange,
}) => {
  const { data: freshOrder } = useGetSingleOrderQuery(order?.id ?? "", {
    skip: !open || !order?.id,
  });
  const [updateOrderStatus, { isLoading: isUpdatingStatus }] =
    useUpdateOrderStatusMutation();
  const [updateOrderPaymentStatus, { isLoading: isUpdatingPayment }] =
    useUpdateOrderPaymentStatusMutation();
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();

  const [cancelReason, setCancelReason] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  if (!order) return null;

  const liveOrder = freshOrder ?? order;
  const nextOrderStatuses = ALLOWED_ORDER_TRANSITIONS[liveOrder.status] ?? [];
  const nextPaymentStatuses =
    ALLOWED_ORDER_PAYMENT_TRANSITIONS[liveOrder.paymentStatus] ?? [];
  const canCancel =
    liveOrder.status === "PENDING" || liveOrder.status === "CONFIRMED";

  const handleStatusChange = async (next: OrderStatus) => {
    setActionError(null);
    try {
      await updateOrderStatus({
        orderId: liveOrder.id,
        status: next,
      }).unwrap();
    } catch (err) {
      setActionError(
        extractApiErrorMessage(err, "Failed to update order status."),
      );
    }
  };

  const handlePaymentStatusChange = async (next: OrderPaymentStatus) => {
    setActionError(null);
    try {
      await updateOrderPaymentStatus({
        orderId: liveOrder.id,
        paymentStatus: next,
      }).unwrap();
    } catch (err) {
      setActionError(
        extractApiErrorMessage(err, "Failed to update payment status."),
      );
    }
  };

  const handleCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    try {
      await cancelOrder({
        orderId: liveOrder.id,
        reason: cancelReason.trim() || "Cancelled by admin",
      }).unwrap();
      setCancelReason("");
    } catch (err) {
      setActionError(extractApiErrorMessage(err, "Failed to cancel order."));
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <Badge variant="secondary">{liveOrder.paymentMethod}</Badge>
            <span className="font-mono text-xs text-muted-foreground">
              {liveOrder.id.slice(0, 12)}...
            </span>
          </div>
          <SheetTitle className="pt-1 text-xl">{liveOrder.fullName}</SheetTitle>
          <SheetDescription>
            {liveOrder.phone} · Placed{" "}
            {new Date(liveOrder.createdAt).toLocaleString()}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          <div className="grid gap-3 rounded-xl border border-border bg-secondary/35 p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Order Status</Label>
              <Select
                value={liveOrder.status}
                disabled={isUpdatingStatus || nextOrderStatuses.length === 0}
                onValueChange={(val) => void handleStatusChange(val as OrderStatus)}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={liveOrder.status}>
                    {liveOrder.status} (Current)
                  </SelectItem>
                  {nextOrderStatuses.map((st) => (
                    <SelectItem key={st} value={st}>
                      → {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Payment Status</Label>
              <Select
                value={liveOrder.paymentStatus}
                disabled={
                  isUpdatingPayment || nextPaymentStatuses.length === 0
                }
                onValueChange={(val) =>
                  void handlePaymentStatusChange(val as OrderPaymentStatus)
                }
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={liveOrder.paymentStatus}>
                    {liveOrder.paymentStatus} (Current)
                  </SelectItem>
                  {nextPaymentStatuses.map((pst) => (
                    <SelectItem key={pst} value={pst}>
                      → {pst}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {actionError && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {actionError}
            </p>
          )}

          {liveOrder.cancelReason && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <span className="font-semibold">Cancellation Reason:</span>{" "}
              {liveOrder.cancelReason}
            </div>
          )}

          <div className="space-y-2 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold">Shipping Address</h4>
            </div>
            <div className="space-y-0.5 text-xs leading-relaxed text-muted-foreground">
              <p className="font-semibold text-foreground">
                {liveOrder.fullName} · {liveOrder.phone}
              </p>
              <p>{liveOrder.addressLine}</p>
              {liveOrder.landmark && <p>Landmark: {liveOrder.landmark}</p>}
              <p>
                {liveOrder.area}, {liveOrder.upazila}, {liveOrder.district}
                {liveOrder.postalCode ? ` - ${liveOrder.postalCode}` : ""}
              </p>
              <p>
                {liveOrder.division}, {liveOrder.country}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold">
                Ordered Items ({liveOrder.items.length})
              </h4>
            </div>

            <div className="space-y-2">
              {liveOrder.items.map((item) => {
                const thumb = item.size?.images?.[0] || item.product?.images?.[0];
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.productName}
                          className="h-11 w-11 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-border bg-muted text-muted-foreground">
                          <Package className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {item.productName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.sizeName} · Qty {item.quantity} × ৳
                          {item.price.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-primary">
                      ৳{item.subtotal.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-border bg-secondary/45 p-4 text-sm">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Subtotal</span>
              <span>৳{liveOrder.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Delivery Fee</span>
              <span>৳{liveOrder.deliveryFee.toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium">
                <Receipt className="h-4 w-4 text-primary" />
                Order Total
              </span>
              <span className="text-xl font-bold text-primary">
                ৳{liveOrder.total.toLocaleString()}
              </span>
            </div>
          </div>

          {canCancel && (
            <form
              onSubmit={handleCancelOrder}
              className="space-y-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5"
            >
              <Label htmlFor="cancel-reason" className="text-xs text-destructive">
                Cancel Order
              </Label>
              <div className="flex gap-2">
                <Input
                  id="cancel-reason"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Optional cancellation reason..."
                  className="h-9 flex-1 text-xs"
                />
                <Button
                  type="submit"
                  variant="destructive"
                  size="sm"
                  disabled={isCancelling}
                  className="gap-1.5"
                >
                  {isCancelling ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
