import React from "react";
import {
  CreditCard,
  MapPin,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const customerModules = [
  {
    title: "My Orders",
    icon: ShoppingBag,
    description:
      "Track order status, inspect order items, and cancel pending orders.",
    endpoints: [
      "GET /orders/my-orders",
      "GET /orders/{orderId}",
      "PATCH /orders/{orderId}/cancel",
    ],
  },
  {
    title: "Saved Addresses",
    icon: MapPin,
    description:
      "Manage home/office delivery addresses and set a default shipping address.",
    endpoints: [
      "GET /addresses/me",
      "POST /addresses",
      "PATCH /addresses/{addressId}/default",
    ],
  },
  {
    title: "My Payments",
    icon: CreditCard,
    description:
      "Review payment attempts, transaction history, and SSLCommerz status.",
    endpoints: [
      "GET /api/v1/payments/my-payments",
      "POST /api/v1/payments/{paymentId}/process",
      "GET /api/v1/payments/{paymentId}/history",
    ],
  },
  {
    title: "Profile & Security",
    icon: UserRound,
    description:
      "Update personal profile details and reset account password via OTP.",
    endpoints: [
      "GET /users/me",
      "PATCH /users/me",
      "PATCH /auth/me/password",
    ],
  },
];

const CustomerDashboardPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Customer Dashboard
          </h1>
          <Badge variant="secondary">Up Next</Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Customer section workspace — scheduled right after the Admin section
          is complete.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {customerModules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Card key={mod.title}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant="outline">Planned</Badge>
                </div>
                <CardTitle className="pt-2 text-lg">{mod.title}</CardTitle>
                <CardDescription>{mod.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {mod.endpoints.map((ep) => (
                    <div
                      key={ep}
                      className="rounded-md border border-border bg-secondary/40 px-2.5 py-1.5 font-mono text-xs"
                    >
                      {ep}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CustomerDashboardPage;
