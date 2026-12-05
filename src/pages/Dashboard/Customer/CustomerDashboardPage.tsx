import React from "react";
import {
  CreditCard,
  MapPin,
  ShoppingBag,
  Sprout,
} from "lucide-react";
import { Link } from "react-router-dom";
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
import { useGetMyAddressesQuery } from "@/store/features/address/addressApi";
import { selectCurrentUser } from "@/store/features/auth/authSlice";
import { useGetMyOrdersQuery } from "@/store/features/order/orderApi";
import { useGetMyPaymentsQuery } from "@/store/features/payment/paymentApi";
import { useAppSelector } from "@/store/hooks";

const CustomerDashboardPage: React.FC = () => {
  const user = useAppSelector(selectCurrentUser);
  const displayName =
    user?.name?.trim() || user?.email?.split("@")[0] || "Customer";

  const { data: ordersRes, isLoading: loadingOrders } = useGetMyOrdersQuery({
    page: 1,
    limit: 5,
  });
  const { data: addresses = [], isLoading: loadingAddresses } =
    useGetMyAddressesQuery();
  const { data: payments = [], isLoading: loadingPayments } =
    useGetMyPaymentsQuery();

  const recentOrders = ordersRes?.data ?? [];
  const totalOrders = ordersRes?.meta?.total ?? recentOrders.length;
  const totalPaid = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome, {displayName}
            </h1>
            <Badge variant="success">
              <Sprout className="h-3 w-3" />
              Customer
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as{" "}
            <span className="font-medium text-foreground">{user?.email}</span>.
            Track your live orders, manage shipping addresses, and complete
            payments.
          </p>
        </div>

        <Button asChild>
          <Link to="/products">Browse Trees &amp; Shrubs</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>My Orders</CardDescription>
            <CardTitle className="text-3xl">
              {loadingOrders ? <Skeleton className="h-8 w-16" /> : totalOrders}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Total orders placed on your account
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Saved Addresses</CardDescription>
            <CardTitle className="text-3xl">
              {loadingAddresses ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                addresses.length
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Ready for quick checkout delivery
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Paid Amount</CardDescription>
            <CardTitle className="text-3xl text-primary">
              {loadingPayments ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                `৳${totalPaid.toLocaleString()}`
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {payments.length} payment record(s)
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Account Status</CardDescription>
            <CardTitle className="text-xl text-primary">
              {user?.isVerified ? "Verified" : "Active"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Role: {user?.role ?? "CUSTOMER"}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Recent Orders</CardTitle>
            <CardDescription>
              Latest orders with live fulfillment and payment status
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard/customer/orders">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loadingOrders ? (
            <div className="space-y-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5"
                >
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-56" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              You haven&apos;t placed any orders yet.{" "}
              <Link
                to="/products"
                className="font-semibold text-primary hover:underline"
              >
                Explore the nursery catalog
              </Link>
              .
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3.5 text-sm"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-muted-foreground">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="font-semibold">
                      {order.items
                        .map((i) => `${i.productName} (${i.sizeName}) ×${i.quantity}`)
                        .join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary">
                      ৳{order.total.toLocaleString()}
                    </span>
                    <Badge
                      variant={
                        order.paymentStatus === "PAID" ? "success" : "outline"
                      }
                    >
                      {order.paymentStatus}
                    </Badge>
                    <Badge variant="secondary">{order.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "My Orders",
            to: "/dashboard/customer/orders",
            icon: ShoppingBag,
            note: "Track dispatches, cancel orders, or finish online payments",
          },
          {
            title: "Saved Addresses",
            to: "/dashboard/customer/addresses",
            icon: MapPin,
            note: "Add, edit, or set a default delivery location",
          },
          {
            title: "Payment History",
            to: "/dashboard/customer/payments",
            icon: CreditCard,
            note: "Review SSLCommerz & COD records and retry unpaid orders",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className="group block">
              <Card className="h-full transition-colors group-hover:border-primary/50">
                <CardHeader>
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <CardTitle className="pt-2 text-base">{item.title}</CardTitle>
                  <CardDescription>{item.note}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CustomerDashboardPage;
