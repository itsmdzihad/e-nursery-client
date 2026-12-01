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
import { selectCurrentUser } from "@/store/features/auth/authSlice";
import { useAppSelector } from "@/store/hooks";

const CustomerDashboardPage: React.FC = () => {
  const user = useAppSelector(selectCurrentUser);
  const displayName =
    user?.name?.trim() || user?.email?.split("@")[0] || "Customer";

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
              Customer Demo
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as{" "}
            <span className="font-medium text-foreground">{user?.email}</span>.
            This demo customer panel is active while customer order, address,
            and payment APIs are connected next.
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
            <CardTitle className="text-3xl">0</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Ready to connect with GET /orders/my-orders
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Saved Addresses</CardDescription>
            <CardTitle className="text-3xl">0</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Ready to connect with GET /addresses/me
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Payments</CardDescription>
            <CardTitle className="text-3xl text-primary">৳0</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Ready to connect with /payments/my-payments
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
