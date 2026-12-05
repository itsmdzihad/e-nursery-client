import React, { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { RefreshButton } from "@/components/dashboard/RefreshButton";
import { PaginationBar } from "@/components/shared/PaginationBar";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import { OrderPaymentStatus } from "@/store/features/order/orderApi";
import {
  ApiPayment,
  useGetPaginatedMyPaymentsQuery,
  useProcessPaymentMutation,
} from "@/store/features/payment/paymentApi";

const STATUS_FILTERS: Array<"ALL" | OrderPaymentStatus> = [
  "ALL",
  "PAID",
  "PENDING",
  "UNPAID",
  "FAILED",
  "CANCELLED",
];

const CustomerPaymentsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderPaymentStatus>(
    "ALL",
  );

  const {
    data: paymentsRes,
    isLoading,
    isFetching,
    refetch,
  } = useGetPaginatedMyPaymentsQuery({
    page,
    limit: 8,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });

  const payments = paymentsRes?.data ?? [];
  const meta = paymentsRes?.meta ?? { page: 1, limit: 8, total: 0, totalPage: 1 };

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
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Transactions ({meta.total})</CardTitle>
              <CardDescription>
                Live payment statuses linked directly to your nursery orders
              </CardDescription>
            </div>
          </div>
          <Tabs
            value={statusFilter}
            onValueChange={(v) => {
              setPage(1);
              setStatusFilter(v as "ALL" | OrderPaymentStatus);
            }}
          >
            <TabsList className="h-auto flex-wrap justify-start gap-1">
              {STATUS_FILTERS.map((st) => (
                <TabsTrigger key={st} value={st} className="text-xs">
                  {st}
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
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>
                    <Skeleton className="h-3 w-56" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
              No payment records match this filter.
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

          <PaginationBar
            page={meta.page}
            totalPages={meta.totalPage}
            totalItems={meta.total}
            isFetching={isFetching}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerPaymentsPage;
