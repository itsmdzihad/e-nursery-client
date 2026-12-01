import React from "react";
import { MapPin, Package, Receipt } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { useAdminCatalog } from "@/context/adminCatalogStore";
import {
  AdminOrder,
  OrderPaymentStatus,
  OrderStatus,
} from "@/types/dashboard";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES: OrderPaymentStatus[] = [
  "UNPAID",
  "PAID",
  "FAILED",
  "REFUNDED",
];

interface OrderInspectorSheetProps {
  order: AdminOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const OrderInspectorSheet: React.FC<OrderInspectorSheetProps> = ({
  order,
  open,
  onOpenChange,
}) => {
  const { orders, updateOrderStatus, updateOrderPaymentStatus } =
    useAdminCatalog();

  if (!order) return null;

  const liveOrder = orders.find((o) => o.id === order.id) ?? order;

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
          <SheetTitle className="pt-1 text-xl">
            {liveOrder.orderNumber}
          </SheetTitle>
          <SheetDescription>
            {liveOrder.customerName} · {liveOrder.customerEmail}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          <div className="grid gap-3 rounded-xl border border-border bg-secondary/35 p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Order Status</Label>
              <Select
                value={liveOrder.status}
                onValueChange={(val) =>
                  updateOrderStatus(liveOrder.id, val as OrderStatus)
                }
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Payment Status</Label>
              <Select
                value={liveOrder.paymentStatus}
                onValueChange={(val) =>
                  updateOrderPaymentStatus(
                    liveOrder.id,
                    val as OrderPaymentStatus,
                  )
                }
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUSES.map((pst) => (
                    <SelectItem key={pst} value={pst}>
                      {pst}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {liveOrder.cancelReason && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <span className="font-semibold">Cancellation Reason:</span>{" "}
              {liveOrder.cancelReason}
            </div>
          )}

          <div className="space-y-2 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold">Shipping Address</h4>
              </div>
              <Badge variant="outline">{liveOrder.shippingAddress.label}</Badge>
            </div>
            <div className="space-y-0.5 text-xs leading-relaxed text-muted-foreground">
              <p className="font-semibold text-foreground">
                {liveOrder.shippingAddress.fullName} ·{" "}
                {liveOrder.shippingAddress.phone}
              </p>
              <p>{liveOrder.shippingAddress.addressLine}</p>
              <p>
                {liveOrder.shippingAddress.area},{" "}
                {liveOrder.shippingAddress.upazila},{" "}
                {liveOrder.shippingAddress.district} -{" "}
                {liveOrder.shippingAddress.postalCode}
              </p>
              <p>
                {liveOrder.shippingAddress.division},{" "}
                {liveOrder.shippingAddress.country}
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
              {liveOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="h-11 w-11 shrink-0 rounded-lg border border-border object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {item.productName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.sizeName} · Qty {item.quantity} × ৳
                        {item.unitPrice.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-primary">
                    ৳{(item.quantity * item.unitPrice).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/45 p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Receipt className="h-4 w-4 text-primary" />
              Order Total
            </div>
            <span className="text-xl font-bold text-primary">
              ৳{liveOrder.totalAmount.toLocaleString()}
            </span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
