import React from "react";
import { Link } from "react-router-dom";
import {
  CreditCard,
  MapPin,
  Package,
  ShoppingBag,
  Sprout,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { selectCurrentUser } from "@/store/features/auth/authSlice";
import { useAppSelector } from "@/store/hooks";

const demoCustomerOrders = [
  {
    orderNumber: "ORD-2026-1041",
    item: "Acer Drummondii Tree (2-3 ft)",
    total: 16000,
    status: "DELIVERED",
    paymentStatus: "PAID",
  },
  {
    orderNumber: "ORD-2026-1042",
    item: "Amelanchier 'Prince William' (3-4 ft)",
    total: 10700,
    status: "SHIPPED",
    paymentStatus: "PAID",
  },
];

const CustomerDashboardPage: React.FC = () => {
  const user = useAppSelector(selectCurrentUser);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome, {user?.name || "Plant Lover"}
            </h1>
            <Badge variant="success">
              <Sprout className="h-3 w-3" />
              Customer Demo
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as <span className="font-medium text-foreground">{user?.email}</span>.
            This demo customer panel is active while full customer modules are
            built next.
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
            <CardTitle className="text-3xl">2</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            1 delivered · 1 in transit
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Saved Addresses</CardDescription>
            <CardTitle className="text-3xl">1</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Default shipping address ready
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Spent</CardDescription>
            <CardTitle className="text-3xl text-primary">৳26,700</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Demo order history summary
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
        <CardHeader>
          <CardTitle className="text-lg">Recent Demo Orders</CardTitle>
          <CardDescription>
            Preview of how your orders will appear once customer order APIs are
            wired.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {demoCustomerOrders.map((ord) => (
                  <TableRow key={ord.orderNumber}>
                    <TableCell className="font-semibold">
                      {ord.orderNumber}
                    </TableCell>
                    <TableCell>{ord.item}</TableCell>
                    <TableCell className="font-semibold text-primary">
                      ৳{ord.total.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success">{ord.paymentStatus}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{ord.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Track Orders",
            icon: ShoppingBag,
            note: "Live delivery updates & order cancellation",
          },
          {
            title: "Saved Addresses",
            icon: MapPin,
            note: "Manage Dhaka & nationwide delivery spots",
          },
          {
            title: "Payment History",
            icon: CreditCard,
            note: "SSLCommerz & bKash transaction receipts",
          },
          {
            title: "Profile & Security",
            icon: UserRound,
            note: "Update profile photo and password OTP",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge variant="outline">
                    <Package className="mr-1 h-3 w-3" />
                    Demo
                  </Badge>
                </div>
                <CardTitle className="pt-2 text-base">{item.title}</CardTitle>
                <CardDescription>{item.note}</CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CustomerDashboardPage;
