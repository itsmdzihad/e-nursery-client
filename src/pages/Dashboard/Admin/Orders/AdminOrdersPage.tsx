import React, { useMemo, useState } from "react";
import { Eye, Search } from "lucide-react";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminCatalog } from "@/context/adminCatalogStore";
import {
  AdminOrder,
  OrderPaymentStatus,
  OrderStatus,
} from "@/types/dashboard";
import { OrderInspectorSheet } from "./OrderInspectorSheet";

const STATUS_TABS: Array<"ALL" | OrderStatus> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const orderStatusVariant = (
  status: OrderStatus,
): "success" | "warning" | "destructive" | "secondary" | "outline" => {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "PENDING":
    case "PROCESSING":
      return "warning";
    case "CANCELLED":
      return "destructive";
    case "SHIPPED":
    case "CONFIRMED":
      return "secondary";
    default:
      return "outline";
  }
};

const paymentStatusVariant = (
  status: OrderPaymentStatus,
): "success" | "warning" | "destructive" | "outline" => {
  switch (status) {
    case "PAID":
      return "success";
    case "UNPAID":
      return "warning";
    case "FAILED":
      return "destructive";
    case "REFUNDED":
    default:
      return "outline";
  }
};

const AdminOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus, updateOrderPaymentStatus } =
    useAdminCatalog();

  const [statusTab, setStatusTab] = useState<"ALL" | OrderStatus>("ALL");
  const [paymentFilter, setPaymentFilter] = useState<
    "ALL" | OrderPaymentStatus
  >("ALL");
  const [search, setSearch] = useState("");
  const [inspectTarget, setInspectTarget] = useState<AdminOrder | null>(null);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusTab !== "ALL" && order.status !== statusTab) return false;
      if (paymentFilter !== "ALL" && order.paymentStatus !== paymentFilter) {
        return false;
      }
      if (!query) return true;
      return (
        order.orderNumber.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.customerEmail.toLowerCase().includes(query) ||
        order.customerPhone.toLowerCase().includes(query)
      );
    });
  }, [orders, statusTab, paymentFilter, search]);

  const paidRevenue = orders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingCount = orders.filter(
    (o) =>
      o.status === "PENDING" ||
      o.status === "CONFIRMED" ||
      o.status === "PROCESSING",
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "DELIVERED").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Order Management
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor customer orders, filter by fulfillment or payment state, and
          update delivery &amp; payment statuses.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Orders</CardDescription>
            <CardTitle className="text-3xl">{orders.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            All nursery orders recorded
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Collected Revenue</CardDescription>
            <CardTitle className="text-3xl text-primary">
              ৳{paidRevenue.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Orders with PAID status
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active / In Progress</CardDescription>
            <CardTitle className="text-3xl">{pendingCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Pending, confirmed, or processing
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Delivered</CardDescription>
            <CardTitle className="text-3xl">{deliveredCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Completed nursery deliveries
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="space-y-4 pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order #, customer, phone..."
                className="h-10 pl-9 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <Select
              value={paymentFilter}
              onValueChange={(val) =>
                setPaymentFilter(val as "ALL" | OrderPaymentStatus)
              }
            >
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Payment status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Payment Status</SelectItem>
                <SelectItem value="PAID">PAID</SelectItem>
                <SelectItem value="UNPAID">UNPAID</SelectItem>
                <SelectItem value="FAILED">FAILED</SelectItem>
                <SelectItem value="REFUNDED">REFUNDED</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Tabs
            value={statusTab}
            onValueChange={(val) => setStatusTab(val as "ALL" | OrderStatus)}
          >
            <TabsList className="h-auto flex-wrap justify-start gap-1">
              {STATUS_TABS.map((tab) => (
                <TabsTrigger key={tab} value={tab} className="text-xs">
                  {tab === "ALL" ? `All (${orders.length})` : tab}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent>
          <div className="rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Fulfillment</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-10 text-center text-muted-foreground"
                    >
                      No orders match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div>
                          <p className="font-semibold text-foreground">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.customerPhone}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} items
                        · {order.shippingAddress.district}
                      </TableCell>
                      <TableCell className="font-semibold text-primary">
                        ৳{order.totalAmount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1.5">
                          <Badge
                            variant={paymentStatusVariant(order.paymentStatus)}
                            className="w-fit"
                          >
                            {order.paymentStatus}
                          </Badge>
                          <Select
                            value={order.paymentStatus}
                            onValueChange={(val) =>
                              updateOrderPaymentStatus(
                                order.id,
                                val as OrderPaymentStatus,
                              )
                            }
                          >
                            <SelectTrigger className="h-7 w-28 text-[11px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="UNPAID">UNPAID</SelectItem>
                              <SelectItem value="PAID">PAID</SelectItem>
                              <SelectItem value="FAILED">FAILED</SelectItem>
                              <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1.5">
                          <Badge
                            variant={orderStatusVariant(order.status)}
                            className="w-fit"
                          >
                            {order.status}
                          </Badge>
                          <Select
                            value={order.status}
                            onValueChange={(val) =>
                              updateOrderStatus(order.id, val as OrderStatus)
                            }
                          >
                            <SelectTrigger className="h-7 w-32 text-[11px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PENDING">PENDING</SelectItem>
                              <SelectItem value="CONFIRMED">
                                CONFIRMED
                              </SelectItem>
                              <SelectItem value="PROCESSING">
                                PROCESSING
                              </SelectItem>
                              <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                              <SelectItem value="DELIVERED">
                                DELIVERED
                              </SelectItem>
                              <SelectItem value="CANCELLED">
                                CANCELLED
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setInspectTarget(order)}
                          title="Inspect order"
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
        </CardContent>
      </Card>

      <OrderInspectorSheet
        order={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => !open && setInspectTarget(null)}
      />
    </div>
  );
};

export default AdminOrdersPage;
