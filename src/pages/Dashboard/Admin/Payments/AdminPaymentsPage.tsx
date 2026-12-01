import React, { useMemo, useState } from "react";
import { Eye, RotateCcw, Search } from "lucide-react";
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
import { useAdminCatalog } from "@/context/adminCatalogStore";
import {
  AdminPayment,
  PaymentMethod,
  PaymentStatus,
} from "@/types/dashboard";
import { PaymentInspectorSheet } from "./PaymentInspectorSheet";
import { RefundPaymentDialog } from "./RefundPaymentDialog";

const paymentBadgeVariant = (
  status: PaymentStatus,
): "success" | "warning" | "destructive" | "outline" => {
  switch (status) {
    case "PAID":
      return "success";
    case "PENDING":
      return "warning";
    case "FAILED":
    case "CANCELLED":
      return "destructive";
    case "REFUNDED":
    default:
      return "outline";
  }
};

const AdminPaymentsPage: React.FC = () => {
  const { payments, updatePaymentStatus } = useAdminCatalog();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PaymentStatus>(
    "ALL",
  );
  const [methodFilter, setMethodFilter] = useState<"ALL" | PaymentMethod>(
    "ALL",
  );

  const [inspectTarget, setInspectTarget] = useState<AdminPayment | null>(null);
  const [refundTarget, setRefundTarget] = useState<AdminPayment | null>(null);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return payments.filter((pay) => {
      if (statusFilter !== "ALL" && pay.status !== statusFilter) return false;
      if (methodFilter !== "ALL" && pay.method !== methodFilter) return false;
      if (!query) return true;
      return (
        pay.transactionId.toLowerCase().includes(query) ||
        pay.orderNumber.toLowerCase().includes(query) ||
        pay.customerName.toLowerCase().includes(query) ||
        pay.customerEmail.toLowerCase().includes(query)
      );
    });
  }, [payments, search, statusFilter, methodFilter]);

  const paidTotal = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingTotal = payments
    .filter((p) => p.status === "PENDING")
    .reduce((sum, p) => sum + p.amount, 0);
  const refundedTotal = payments
    .filter((p) => p.refund)
    .reduce((sum, p) => sum + (p.refund?.amount ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Payments &amp; Refunds
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review payment gateway transactions, update statuses, inspect audit
          history, and issue customer refunds.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Transactions</CardDescription>
            <CardTitle className="text-3xl">{payments.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Recorded across all gateways
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Settled Volume</CardDescription>
            <CardTitle className="text-3xl text-primary">
              ৳{paidTotal.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Confirmed PAID transactions
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Collection</CardDescription>
            <CardTitle className="text-3xl">
              ৳{pendingTotal.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Awaiting gateway or COD settlement
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Refunded</CardDescription>
            <CardTitle className="text-3xl">
              ৳{refundedTotal.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Processed customer refunds
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search txn ID, order #, customer..."
                className="h-10 pl-9 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select
                value={statusFilter}
                onValueChange={(val) =>
                  setStatusFilter(val as "ALL" | PaymentStatus)
                }
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="PAID">PAID</SelectItem>
                  <SelectItem value="PENDING">PENDING</SelectItem>
                  <SelectItem value="FAILED">FAILED</SelectItem>
                  <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                  <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={methodFilter}
                onValueChange={(val) =>
                  setMethodFilter(val as "ALL" | PaymentMethod)
                }
              >
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Methods</SelectItem>
                  <SelectItem value="SSLCOMMERZ">SSLCOMMERZ</SelectItem>
                  <SelectItem value="BKASH">BKASH</SelectItem>
                  <SelectItem value="CARD">CARD</SelectItem>
                  <SelectItem value="CASH_ON_DELIVERY">
                    CASH_ON_DELIVERY
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction</TableHead>
                  <TableHead>Order &amp; Customer</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-10 text-center text-muted-foreground"
                    >
                      No payment records match your search.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((pay) => (
                    <TableRow key={pay.id}>
                      <TableCell>
                        <div>
                          <p className="font-mono text-xs font-semibold text-foreground">
                            {pay.transactionId}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {new Date(pay.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-semibold text-foreground">
                            {pay.orderNumber}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {pay.customerName}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{pay.method}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-primary">
                        ৳{pay.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1.5">
                          <Badge
                            variant={paymentBadgeVariant(pay.status)}
                            className="w-fit"
                          >
                            {pay.status}
                          </Badge>
                          <Select
                            value={pay.status}
                            onValueChange={(val) =>
                              updatePaymentStatus(pay.id, val as PaymentStatus)
                            }
                          >
                            <SelectTrigger className="h-7 w-32 text-[11px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PENDING">PENDING</SelectItem>
                              <SelectItem value="PAID">PAID</SelectItem>
                              <SelectItem value="FAILED">FAILED</SelectItem>
                              <SelectItem value="CANCELLED">
                                CANCELLED
                              </SelectItem>
                              <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setInspectTarget(pay)}
                            title="Inspect payment history"
                            className="h-8 w-8"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {pay.status === "PAID" && !pay.refund && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setRefundTarget(pay)}
                              className="h-8 gap-1 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Refund
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <PaymentInspectorSheet
        payment={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => !open && setInspectTarget(null)}
        onOpenRefund={(payment) => setRefundTarget(payment)}
      />

      <RefundPaymentDialog
        payment={refundTarget}
        open={Boolean(refundTarget)}
        onOpenChange={(open) => !open && setRefundTarget(null)}
      />
    </div>
  );
};

export default AdminPaymentsPage;
