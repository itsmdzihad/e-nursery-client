import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CreditCard,
  FolderTree,
  Package,
  ShoppingBag,
  Users,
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
import { useGetCategoriesQuery } from "@/store/features/catalog/categoryApi";
import { useGetProductsQuery } from "@/store/features/catalog/productApi";
import { useGetAllOrdersQuery } from "@/store/features/order/orderApi";
import { useGetAllPaymentsQuery } from "@/store/features/payment/paymentApi";
import { useGetAllUsersQuery } from "@/store/features/user/userApi";

const AdminOverviewPage: React.FC = () => {
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: products = [] } = useGetProductsQuery();
  const { data: ordersRes } = useGetAllOrdersQuery({ page: 1, limit: 50 });
  const { data: paymentsRes } = useGetAllPaymentsQuery({ page: 1, limit: 50 });
  const { data: usersRes } = useGetAllUsersQuery({ page: 1, limit: 50 });

  const orders = ordersRes?.data ?? [];
  const payments = paymentsRes?.data ?? [];
  const users = usersRes?.data ?? [];

  const rootCount = categories.filter((c) => !c.parentId).length;
  const totalVariants = products.reduce((sum, p) => sum + p.sizes.length, 0);
  const paidRevenue = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);
  const activeOrders = orders.filter(
    (o) =>
      o.status === "PENDING" ||
      o.status === "CONFIRMED" ||
      o.status === "PROCESSING",
  ).length;
  const verifiedUsers = users.filter((u) => u.isVerified).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Admin Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your live e-nursery categories, products, orders, payments, and
          user accounts from one workspace.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Live Catalog</CardDescription>
            <CardTitle className="text-3xl">
              {products.length} Products
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {categories.length} categories ({rootCount} root) · {totalVariants}{" "}
            sizes
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Orders</CardDescription>
            <CardTitle className="text-3xl">
              {ordersRes?.meta.total ?? orders.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {activeOrders} active awaiting fulfillment
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Settled Revenue</CardDescription>
            <CardTitle className="text-3xl text-primary">
              ৳{paidRevenue.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Across {paymentsRes?.meta.total ?? payments.length} payment records
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Users</CardDescription>
            <CardTitle className="text-3xl">
              {usersRes?.meta.total ?? users.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {verifiedUsers} verified accounts
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <FolderTree className="h-5 w-5" />
              </div>
              <Badge variant="success">Live API</Badge>
            </div>
            <CardTitle className="pt-2 text-xl">Category Management</CardTitle>
            <CardDescription>
              Tree hierarchy, root collections, slug availability, move
              hierarchy, and subcategory product inspection.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full gap-2">
              <Link to="/dashboard/admin/categories">
                Open Categories
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <Package className="h-5 w-5" />
              </div>
              <Badge variant="success">Live API</Badge>
            </div>
            <CardTitle className="pt-2 text-xl">Product Management</CardTitle>
            <CardDescription>
              Create and edit nursery products with PC image uploads, category
              links, and per-size pricing &amp; stock.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full gap-2">
              <Link to="/dashboard/admin/products">
                Open Products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Orders",
            to: "/dashboard/admin/orders",
            icon: ShoppingBag,
            note: "Track order pipeline, shipping address, and status updates",
            count: `${ordersRes?.meta.total ?? orders.length} orders`,
          },
          {
            title: "Payments",
            to: "/dashboard/admin/payments",
            icon: CreditCard,
            note: "Review transactions, gateway attempts, and refund records",
            count: `${paymentsRes?.meta.total ?? payments.length} transactions`,
          },
          {
            title: "Users",
            to: "/dashboard/admin/users",
            icon: Users,
            note: "Search by email, update roles, and toggle verification",
            count: `${usersRes?.meta.total ?? users.length} accounts`,
          },
        ].map((mod) => {
          const Icon = mod.icon;
          return (
            <Card key={mod.to} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge variant="secondary">{mod.count}</Badge>
                </div>
                <CardTitle className="pt-2 text-lg">{mod.title}</CardTitle>
                <CardDescription>{mod.note}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full gap-2">
                  <Link to={mod.to}>
                    Open {mod.title}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default AdminOverviewPage;
