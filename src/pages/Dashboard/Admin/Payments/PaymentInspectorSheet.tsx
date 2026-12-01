import React from "react";
import { Clock, CreditCard, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ApiPayment,
  useGetPaymentByIdQuery,
} from "@/store/features/payment/paymentApi";

interface PaymentInspectorSheetProps {
  payment: ApiPayment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PaymentInspectorSheet: React.FC<PaymentInspectorSheetProps> = ({
  payment,
  open,
  onOpenChange,
}) => {
  const { data: freshPayment } = useGetPaymentByIdQuery(payment?.id ?? "", {
    skip: !open || !payment?.id,
  });

  if (!payment) return null;

  const livePayment = freshPayment ?? payment;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <Badge variant="secondary">{livePayment.method}</Badge>
            <Badge variant="outline">
              {livePayment.gateway || "Direct"}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              {livePayment.transactionId || livePayment.id.slice(0, 12)}
            </span>
          </div>
          <SheetTitle className="pt-1 text-xl">
            ৳{livePayment.amount.toLocaleString()} {livePayment.currency}
          </SheetTitle>
          <SheetDescription>
            {livePayment.order
              ? `${livePayment.order.fullName} (${livePayment.order.phone}) · Order #${livePayment.orderId.slice(0, 8)}`
              : `Order #${livePayment.orderId.slice(0, 8)}`}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-secondary/35 p-3.5 text-xs">
            <div>
              <p className="text-muted-foreground">Payment Status</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {livePayment.status}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Order Status</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {livePayment.order?.status ?? "—"}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold">
                Gateway Attempts ({livePayment.paymentAttempts.length})
              </h4>
            </div>
            {livePayment.paymentAttempts.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No gateway attempts recorded for this payment yet.
              </p>
            ) : (
              <div className="space-y-2">
                {livePayment.paymentAttempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="rounded-xl border border-border bg-card p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary" className="text-[10px]">
                        {attempt.status}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(attempt.attemptedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-foreground">
                      {attempt.gatewayTransactionId}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold">
                Refund Records ({livePayment.refunds.length})
              </h4>
            </div>
            {livePayment.refunds.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No refunds recorded on this payment.
              </p>
            ) : (
              <div className="space-y-2">
                {livePayment.refunds.map((refund) => (
                  <div
                    key={refund.id}
                    className="space-y-1 rounded-xl border border-border bg-card p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-semibold text-primary">
                        <CreditCard className="h-3.5 w-3.5" />৳
                        {refund.amount.toLocaleString()}
                      </span>
                      <Badge variant="outline">{refund.status}</Badge>
                    </div>
                    {refund.reason && (
                      <p className="text-muted-foreground">{refund.reason}</p>
                    )}
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(refund.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
