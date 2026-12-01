import React from "react";
import { Clock, CreditCard, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { AdminPayment, PaymentStatus } from "@/types/dashboard";

const PAYMENT_STATUSES: PaymentStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
];

interface PaymentInspectorSheetProps {
  payment: AdminPayment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenRefund: (payment: AdminPayment) => void;
}

export const PaymentInspectorSheet: React.FC<PaymentInspectorSheetProps> = ({
  payment,
  open,
  onOpenChange,
  onOpenRefund,
}) => {
  const { payments, updatePaymentStatus } = useAdminCatalog();

  if (!payment) return null;

  const livePayment = payments.find((p) => p.id === payment.id) ?? payment;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <Badge variant="secondary">{livePayment.method}</Badge>
            <span className="font-mono text-xs text-muted-foreground">
              {livePayment.transactionId}
            </span>
          </div>
          <SheetTitle className="pt-1 text-xl">
            ৳{livePayment.amount.toLocaleString()} · {livePayment.orderNumber}
          </SheetTitle>
          <SheetDescription>
            {livePayment.customerName} ({livePayment.customerEmail})
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-secondary/35 p-3.5 text-xs">
            <div>
              <p className="text-muted-foreground">Gateway Reference</p>
              <p className="mt-0.5 font-mono font-semibold text-foreground">
                {livePayment.gatewayRef}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Currency</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {livePayment.currency}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Update Payment Status</Label>
            <div className="flex items-center gap-2">
              <Select
                value={livePayment.status}
                onValueChange={(val) =>
                  updatePaymentStatus(livePayment.id, val as PaymentStatus)
                }
              >
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {livePayment.status === "PAID" && !livePayment.refund && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onOpenChange(false);
                    onOpenRefund(livePayment);
                  }}
                  className="gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Refund
                </Button>
              )}
            </div>
          </div>

          {livePayment.refund && (
            <div className="space-y-1.5 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <CreditCard className="h-4 w-4 text-primary" />
                  Refund Record
                </span>
                <Badge variant="outline">{livePayment.refund.status}</Badge>
              </div>
              <p className="text-sm font-bold text-primary">
                ৳{livePayment.refund.amount.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">
                {livePayment.refund.reason}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Processed{" "}
                {new Date(livePayment.refund.refundedAt).toLocaleString()}
              </p>
            </div>
          )}

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold">
                Payment History ({livePayment.history.length})
              </h4>
            </div>
            <div className="space-y-2.5">
              {livePayment.history.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-border bg-card p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="text-[10px]">
                      {entry.status}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-foreground">{entry.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
