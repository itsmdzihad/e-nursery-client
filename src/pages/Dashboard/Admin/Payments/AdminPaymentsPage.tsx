import React, { useState } from "react";
import { Eye, Search } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  BackendPaymentMethod,
  OrderPaymentStatus,
} from "@/store/features/order/orderApi";
import {
  ApiPayment,
  useGetAllPaymentsQuery,
} from "@/store/features/payment/paymentApi";
import { PaymentInspectorSheet } from "./PaymentInspectorSheet";

const paymentBadgeVariant = (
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

const AdminPaymentsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderPaymentStatus>(
    "ALL",
  );
  const [methodFilter, setMethodFilter] = useState<
    "ALL" | BackendPaymentMethod
  >("ALL");
  const [inspectTarget, setInspectTarget] = useState<ApiPayment | null>(null);

  const {
    data: paymentsRes,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAllPaymentsQuery({
    page,
    limit: 10,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    method: methodFilter === "ALL" ? undefined : methodFilter,
    search: search.trim() || undefined,
  });

  const payments = paymentsRes?.data ?? [];
  const meta = paymentsRes?.meta ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  };

  const paidTotal = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingTotal = payments
    .filter((p) => p.status === "PENDING" || p.status === "UNPAID")
    .reduce((sum, p) => sum + p.amount, 0);
  const refundedTotal = payments.reduce(
    (sum, p) => sum + p.refunds.reduce((rs, r) => rs + r.amount, 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Payments &amp; Attempts
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review live gateway payments, SSLCommerz attempts, and linked order
            settlements.
          </p>
        </div>

        <RefreshButton
          onRefresh={refetch}
          isFetching={isFetching}
          title="Refresh payments"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Transactions</CardDescription>
            <CardTitle className="text-3xl">{meta.total}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Recorded in database
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Settled Volume (Page)</CardDescription>
            <CardTitle className="text-3xl text-primary">
              ৳{paidTotal.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Confirmed PAID payments
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending (Page)</CardDescription>
            <CardTitle className="text-3xl">
              ৳{pendingTotal.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Awaiting gateway or COD confirmation
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Refunded (Page)</CardDescription>
            <CardTitle className="text-3xl">
              ৳{refundedTotal.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Recorded refund entries
          </CardContent>
        </Card>
      </div>

      {isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <span>
            {extractApiErrorMessage(
              error,
              "Could not load payments from backend.",
            )}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                placeholder="Search payment ID, txn ID, gateway..."
                className="h-10 pl-9 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setStatusFilter(val as "ALL" | OrderPaymentStatus);
                }}
              >
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="PAID">PAID</SelectItem>
                  <SelectItem value="PENDING">PENDING</SelectItem>
                  <SelectItem value="UNPAID">UNPAID</SelectItem>
                  <SelectItem value="FAILED">FAILED</SelectItem>
                  <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                  <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={methodFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setMethodFilter(val as "ALL" | BackendPaymentMethod);
                }}
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Filter method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Methods</SelectItem>
                  <SelectItem value="ONLINE">ONLINE</SelectItem>
                  <SelectItem value="COD">COD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading || isFetching ? (
            <div className="space-y-3 rounded-xl border border-border p-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={`payment-skel-${idx}`}
                  className="grid grid-cols-6 items-center gap-3 py-2"
                >
                  <Skeleton className="h-8 w-28" />
                  <Skeleton className="h-8 w-36" />
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="ml-auto h-8 w-8 rounded-md" />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction</TableHead>
                    <TableHead>Order &amp; Customer</TableHead>
                    <TableHead>Method / Gateway</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-10 text-center text-muted-foreground"
                      >
                        No payment records found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    payments.map((pay) => (
                      <TableRow key={pay.id}>
                        <TableCell>
                          <div>
                            <p className="font-mono text-xs font-semibold text-foreground">
                              {pay.transactionId || `#${pay.id.slice(0, 8)}`}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {new Date(pay.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-semibold text-foreground">
                              {pay.order?.fullName ?? "Customer"}
                            </p>
                            <p className="font-mono text-xs text-muted-foreground">
                              Order #{pay.orderId.slice(0, 8)}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1.5">
                            <Badge variant="secondary">{pay.method}</Badge>
                            {pay.gateway && (
                              <Badge variant="outline">{pay.gateway}</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-primary">
                          ৳{pay.amount.toLocaleString()} {pay.currency}
                        </TableCell>
                        <TableCell>
                          <Badge variant={paymentBadgeVariant(pay.status)}>
                            {pay.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setInspectTarget(pay)}
                            title="Inspect payment attempts & refunds"
                            className="h-8 w-8"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          <PaginationBar
            page={meta.page}
            totalPages={meta.totalPages}
            totalItems={meta.total}
            isFetching={isFetching}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>

      <PaymentInspectorSheet
        payment={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => !open && setInspectTarget(null)}
      />
    </div>
  );
};

export default AdminPaymentsPage;
