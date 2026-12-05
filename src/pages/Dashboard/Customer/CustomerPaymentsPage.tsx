import React, { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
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
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  ApiPayment,
  useGetMyPaymentsQuery,
  useProcessPaymentMutation,
} from "@/store/features/payment/paymentApi";

const CustomerPaymentsPage: React.FC = () => {
  const {
    data: payments = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetMyPaymentsQuery();
  const [processPayment] = useProcessPaymentMutation();

  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRetryPayment = async (payment: ApiPayment) => {
    setError(null);
    setRetryingId(payment.id);
    try {
      const session = await processPayment(payment.id).unwrap();
      if (!session?.url) {
        throw new Error("Gateway checkout URL missing.");
      }
      window.location.assign(session.url);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Unable to initiate payment."));
      setRetryingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review SSLCommerz and COD records and finish pending online
            payments.
          </p>
        </div>
        <RefreshButton
          onRefresh={refetch}
          isFetching={isFetching}
          title="Refresh payment history"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Transactions ({payments.length})</CardTitle>
          <CardDescription>
            Live payment statuses linked directly to your nursery orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              Loading payments...
            </div>
          ) : payments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
              No payment records yet.
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => {
                const canRetry =
                  payment.method !== "COD" &&
                  payment.order?.status !== "CANCELLED" &&
                  payment.status !== "PAID" &&
                  payment.status !== "REFUNDED";

                return (
                  <div
                    key={payment.id}
                    className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          Order #{payment.orderId.slice(0, 8).toUpperCase()}
                        </span>
                        <Badge variant="outline">{payment.method}</Badge>
                        {payment.gateway && (
                          <Badge variant="secondary">{payment.gateway}</Badge>
                        )}
                        <Badge
                          variant={
                            payment.status === "PAID"
                              ? "success"
                              : payment.status === "FAILED"
                                ? "destructive"
                                : "outline"
                          }
                        >
                          {payment.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {payment.transactionId
                          ? `Txn ID: ${payment.transactionId}`
                          : "Awaiting transaction confirmation"}{" "}
                        • {payment.paymentAttempts.length} attempt(s) •{" "}
                        {new Date(payment.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-primary">
                        ৳{payment.amount.toLocaleString()}
                      </span>
                      {canRetry && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={retryingId === payment.id}
                          onClick={() => void handleRetryPayment(payment)}
                          className="gap-1.5"
                        >
                          {retryingId === payment.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="h-3.5 w-3.5" />
                          )}
                          Pay Now
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerPaymentsPage;
