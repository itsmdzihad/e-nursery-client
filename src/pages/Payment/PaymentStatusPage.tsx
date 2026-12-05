import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Truck,
  XCircle,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import { selectIsAuthenticated } from "@/store/features/auth/authSlice";
import { useGetSingleOrderQuery } from "@/store/features/order/orderApi";
import {
  useCreatePaymentMutation,
  useGetPaymentByOrderIdQuery,
  useProcessPaymentMutation,
} from "@/store/features/payment/paymentApi";
import { useAppSelector } from "@/store/hooks";

interface PaymentStatusPageProps {
  outcome: "success" | "fail" | "cancel";
}

const PaymentStatusPage: React.FC<PaymentStatusPageProps> = ({ outcome }) => {
  const [searchParams] = useSearchParams();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const orderId = searchParams.get("order_id") ?? "";
  const paymentIdParam = searchParams.get("payment_id") ?? "";
  const tranId = searchParams.get("tran_id") ?? "";
  const mode = searchParams.get("mode") ?? "";
  const reason = searchParams.get("reason") ?? "";

  const { data: order, isLoading: loadingOrder } = useGetSingleOrderQuery(
    orderId,
    { skip: !orderId || !isAuthenticated },
  );

  const { data: payment } = useGetPaymentByOrderIdQuery(orderId, {
    skip: !orderId || !isAuthenticated,
  });

  const [createPayment, { isLoading: isCreatingPayment }] =
    useCreatePaymentMutation();
  const [processPayment, { isLoading: isProcessing }] =
    useProcessPaymentMutation();
  const [retryError, setRetryError] = useState<string | null>(null);

  const resolvedPaymentId = payment?.id || paymentIdParam;
  const isCodOrder = mode === "cod" || order?.paymentMethod === "COD";

  const handleRetryPayment = async () => {
    setRetryError(null);
    try {
      const targetPaymentId = resolvedPaymentId
        ? resolvedPaymentId
        : orderId
          ? (await createPayment(orderId).unwrap()).id
          : "";

      if (!targetPaymentId) {
        setRetryError("Payment reference missing. Retry from My Orders.");
        return;
      }

      const session = await processPayment(targetPaymentId).unwrap();
      if (!session?.url) {
        throw new Error("Gateway checkout URL missing.");
      }
      window.location.assign(session.url);
    } catch (err) {
      setRetryError(
        extractApiErrorMessage(err, "Unable to restart SSLCommerz checkout."),
      );
    }
  };

  const title =
    outcome === "success"
      ? isCodOrder
        ? "Order Confirmed — Cash on Delivery"
        : "Payment Completed Successfully"
      : outcome === "fail"
        ? "Payment Could Not Be Completed"
        : "Payment Session Cancelled";

  const subtitle =
    outcome === "success"
      ? isCodOrder
        ? "Thank you for shopping with E-Nursery. Your live plants are queued for dispatch."
        : "Your SSLCommerz transaction was verified and your nursery order is now confirmed."
      : outcome === "fail"
        ? reason ||
          "The payment gateway did not complete this transaction. Your order is preserved so you can retry anytime."
        : "You exited the SSLCommerz checkout before finishing payment. Your order remains saved for a quick retry.";

  const StatusIcon =
    outcome === "success"
      ? CheckCircle2
      : outcome === "fail"
        ? XCircle
        : AlertTriangle;

  const heroBadge =
    outcome === "success"
      ? { label: isCodOrder ? "Order Placed" : "Verified Payment", variant: "success" as const }
      : outcome === "fail"
        ? { label: "Payment Failed", variant: "destructive" as const }
        : { label: "Payment Cancelled", variant: "warning" as const };

  const iconRingClass =
    outcome === "success"
      ? "border-[#13b94b]/30 bg-[#13b94b]/10 text-[#13b94b] dark:border-[#63d857]/40 dark:bg-[#63d857]/15 dark:text-[#63d857]"
      : outcome === "fail"
        ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400";

  const steps = [
    { label: "Basket & Shipping", done: true },
    { label: "Order Created", done: true },
    {
      label: isCodOrder
        ? "COD Scheduled"
        : outcome === "success"
          ? "Payment Verified"
          : outcome === "fail"
            ? "Payment Failed"
            : "Awaiting Payment",
      done: outcome === "success",
      failed: outcome === "fail",
    },
  ];

  return (
    <main className="bg-white text-[#13231c]">
      <section className="mx-auto max-w-[1040px] px-4 py-12 lg:py-16">
        {/* Top Progress Timeline */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold sm:gap-5 sm:text-sm">
          {steps.map((step, index) => (
            <React.Fragment key={step.label}>
              <div className="flex items-center gap-2">
                <span
                  className={`grid size-6 place-items-center rounded-full text-xs font-bold ${
                    step.failed
                      ? "bg-destructive text-white"
                      : step.done
                        ? "bg-[#173f2d] text-white dark:bg-[#63d857] dark:text-[#06100b]"
                        : "border border-border bg-secondary text-muted-foreground"
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={
                    step.failed
                      ? "text-destructive"
                      : step.done
                        ? "text-[#13231c] dark:text-[#eef7ef]"
                        : "text-muted-foreground"
                  }
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden h-px w-10 bg-border sm:block" />
              )}
            </React.Fragment>
          ))}
        </div>

        <Card className="overflow-hidden border-[#d9ddd5] shadow-lg dark:border-[#315341]">
          <div
            className={`h-1.5 w-full ${
              outcome === "success"
                ? "bg-gradient-to-r from-[#173f2d] via-[#49d33f] to-[#63d857]"
                : outcome === "fail"
                  ? "bg-destructive"
                  : "bg-amber-500"
            }`}
          />

          <CardHeader className="space-y-3 bg-[#f7f8f3] px-6 py-8 text-center dark:bg-[#14241d]">
            <div className="flex justify-center">
              <Badge variant={heroBadge.variant} className="gap-1.5 px-3 py-1">
                <Sprout className="h-3.5 w-3.5" />
                {heroBadge.label}
              </Badge>
            </div>
            <div
              className={`mx-auto grid size-16 place-items-center rounded-full border ${iconRingClass}`}
            >
              <StatusIcon className="size-8" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </CardTitle>
            <CardDescription className="mx-auto max-w-xl text-sm leading-relaxed">
              {subtitle}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 p-6 sm:p-8">
            {/* Reference Summary Grid */}
            {(orderId || tranId || resolvedPaymentId || order) && (
              <div className="grid gap-3 rounded-xl border border-[#d9ddd5] bg-[#f7f8f3] p-4 text-sm dark:border-[#315341] dark:bg-[#14241d] sm:grid-cols-2 lg:grid-cols-4">
                {orderId && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Order ID</p>
                    <p className="break-all font-mono text-xs font-semibold">
                      #{orderId.slice(0, 12).toUpperCase()}
                    </p>
                  </div>
                )}

                {(payment?.transactionId || tranId) && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Transaction Ref
                    </p>
                    <p className="break-all font-mono text-xs font-semibold">
                      {payment?.transactionId || tranId}
                    </p>
                  </div>
                )}

                {order && (
                  <>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Payment Status
                      </p>
                      <Badge
                        variant={
                          order.paymentStatus === "PAID"
                            ? "success"
                            : order.paymentStatus === "FAILED"
                              ? "destructive"
                              : "outline"
                        }
                      >
                        {order.paymentStatus} • {order.paymentMethod}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Total Amount
                      </p>
                      <p className="text-base font-bold text-[#173f2d] dark:text-[#63d857]">
                        ৳{order.total.toLocaleString()}
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {loadingOrder && (
              <div className="grid gap-4 lg:grid-cols-[1.4fr_0.9fr]">
                <div className="space-y-2.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-28 w-full rounded-xl" />
                  <Skeleton className="h-24 w-full rounded-xl" />
                </div>
              </div>
            )}

            {order && (
              <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
                {/* Ordered Plants */}
                <div className="space-y-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                    <Package className="h-4 w-4 text-primary" />
                    Order Items ({order.items.length})
                  </h3>
                  <div className="space-y-2.5">
                    {order.items.map((item) => {
                      const img =
                        item.size?.images?.[0] ||
                        item.product?.images?.[0] ||
                        "";
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-sm"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {img ? (
                              <img
                                src={img}
                                alt={item.productName}
                                className="size-12 shrink-0 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold">
                                {item.productName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {item.sizeName} • ৳
                                {item.price.toLocaleString()} × {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 font-bold text-[#173f2d] dark:text-[#63d857]">
                            ৳{item.subtotal.toLocaleString()}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Delivery & Billing Breakdown */}
                <div className="space-y-4">
                  <div className="rounded-xl border border-border bg-card p-4 text-sm">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      <MapPin className="h-4 w-4 text-primary" />
                      Shipping Destination
                    </h3>
                    <p className="mt-2 font-bold">{order.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.phone}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-foreground/85">
                      {order.addressLine}
                      {order.area ? `, ${order.area}` : ""}
                      {order.upazila ? `, ${order.upazila}` : ""},{" "}
                      {order.district}, {order.division}
                    </p>
                  </div>

                  <div className="space-y-2 rounded-xl border border-border bg-card p-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>৳{order.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Delivery Fee
                      </span>
                      <span>৳{order.deliveryFee.toLocaleString()}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-base font-bold">
                      <span>Total</span>
                      <span className="text-[#173f2d] dark:text-[#63d857]">
                        ৳{order.total.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {retryError && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs font-medium text-destructive">
                {retryError}
              </p>
            )}

            <Separator />

            {/* Action Buttons & Guarantees */}
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-primary" />
                  Careful botanical packaging
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  1-year healthy plant guarantee
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {outcome !== "success" &&
                  isAuthenticated &&
                  (resolvedPaymentId || orderId) && (
                    <Button
                      type="button"
                      disabled={isProcessing || isCreatingPayment}
                      onClick={() => void handleRetryPayment()}
                      className="gap-2"
                    >
                      {isProcessing || isCreatingPayment ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                      Retry Payment
                    </Button>
                  )}

                {isAuthenticated && (
                  <Button
                    asChild
                    variant={outcome === "success" ? "default" : "outline"}
                    className="gap-2"
                  >
                    <Link to="/dashboard/customer/orders">
                      <CreditCard className="h-4 w-4" />
                      View My Orders
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}

                <Button asChild variant="outline" className="gap-2">
                  <Link to="/products">
                    <ShoppingBag className="h-4 w-4" />
                    Continue Shopping
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
};

export default PaymentStatusPage;
