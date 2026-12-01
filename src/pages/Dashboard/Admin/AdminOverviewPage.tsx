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
import { useAdminCatalog } from "@/context/adminCatalogStore";

const AdminOverviewPage: React.FC = () => {
  const { categories, rootCategories, products } = useAdminCatalog();
  const totalVariants = products.reduce((sum, p) => sum + p.sizes.length, 0);
  const lowStock = products.filter(
    (p) => p.sizes.reduce((sum, s) => sum + s.quantity, 0) <= 5,
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Admin Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your e-nursery catalog first (Categories &amp; Products) before
          wiring Orders, Payments, and Users.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Categories</CardDescription>
            <CardTitle className="text-3xl">{categories.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {rootCategories.length} root · {categories.length - rootCategories.length}{" "}
            subcategories
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Products</CardDescription>
            <CardTitle className="text-3xl">{products.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {totalVariants} total size variants
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Stock Alerts</CardDescription>
            <CardTitle className="text-3xl">{lowStock}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Low or sold-out products
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Phase</CardDescription>
            <CardTitle className="text-xl text-primary">
              Catalog UI
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Local mock state · No API calls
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
              <Badge variant="success">Ready</Badge>
            </div>
            <CardTitle className="pt-2 text-xl">
              1. Category Management
            </CardTitle>
            <CardDescription>
              Full category tree, root views, slug availability check, move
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
              <Badge variant="success">Ready</Badge>
            </div>
            <CardTitle className="pt-2 text-xl">
              2. Product Management
            </CardTitle>
            <CardDescription>
              Create and edit nursery products with multi-image galleries,
              category assignments, and per-size pricing and inventory.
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

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Next Admin Modules</CardTitle>
          <CardDescription>
            Staged from your OpenAPI spec for the upcoming steps.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {[
            {
              title: "Orders",
              to: "/dashboard/admin/orders",
              icon: ShoppingBag,
              note: "Status updates, payment status & admin summary",
            },
            {
              title: "Payments",
              to: "/dashboard/admin/payments",
              icon: CreditCard,
              note: "Transactions, status changes & refunds",
            },
            {
              title: "Users",
              to: "/dashboard/admin/users",
              icon: Users,
              note: "Accounts, role management & verification",
            },
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="flex items-start gap-3 rounded-xl border border-border bg-secondary/35 p-3.5 transition-colors hover:border-primary/40"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">{mod.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {mod.note}
                  </p>
                </div>
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOverviewPage;
