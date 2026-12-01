import React, { useMemo, useState } from "react";
import {
  Eye,
  LayoutGrid,
  Package,
  Pencil,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminCatalog } from "@/context/adminCatalogStore";
import { AdminProduct } from "@/types/dashboard";
import { ProductFormDialog } from "./ProductFormDialog";
import { ProductInspectorSheet } from "./ProductInspectorSheet";

type StockFilter = "all" | "in-stock" | "low-stock" | "sold-out";

const getProductStock = (product: AdminProduct) =>
  product.sizes.reduce((sum, size) => sum + size.quantity, 0);

const AdminProductsPage: React.FC = () => {
  const {
    products,
    categories,
    categoryById,
    getDescendantIds,
    deleteProduct,
  } = useAdminCatalog();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [activeTab, setActiveTab] = useState("table");

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null,
  );
  const [inspectTarget, setInspectTarget] = useState<AdminProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const allowedCatIds =
      categoryFilter !== "all" && categoryFilter !== "uncategorized"
        ? new Set([categoryFilter, ...getDescendantIds(categoryFilter)])
        : null;

    return products.filter((prod) => {
      if (categoryFilter === "uncategorized" && prod.categoryId !== null) {
        return false;
      }
      if (allowedCatIds && (!prod.categoryId || !allowedCatIds.has(prod.categoryId))) {
        return false;
      }

      const totalStock = getProductStock(prod);
      if (stockFilter === "in-stock" && totalStock <= 5) return false;
      if (stockFilter === "low-stock" && (totalStock === 0 || totalStock > 5)) {
        return false;
      }
      if (stockFilter === "sold-out" && totalStock > 0) return false;

      if (!query) return true;
      return (
        prod.name.toLowerCase().includes(query) ||
        prod.description.toLowerCase().includes(query) ||
        prod.sizes.some((s) => s.name.toLowerCase().includes(query))
      );
    });
  }, [products, search, categoryFilter, stockFilter, getDescendantIds]);

  const totalVariants = products.reduce((sum, p) => sum + p.sizes.length, 0);
  const totalUnits = products.reduce((sum, p) => sum + getProductStock(p), 0);
  const attentionCount = products.filter((p) => getProductStock(p) <= 5).length;

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEditModal = (product: AdminProduct) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const renderStockBadge = (stock: number) => {
    if (stock === 0) {
      return <Badge variant="destructive">Sold Out</Badge>;
    }
    if (stock <= 5) {
      return <Badge variant="warning">Low ({stock})</Badge>;
    }
    return <Badge variant="success">In Stock ({stock})</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage trees, hedging packs, multi-image galleries, category links,
            and height/size variant stock.
          </p>
        </div>

        <Button onClick={openCreateModal} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Products</CardDescription>
            <CardTitle className="text-3xl">{products.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Active nursery SKUs in catalog
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Size Variants</CardDescription>
            <CardTitle className="text-3xl">{totalVariants}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Height & pack tiers across products
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Inventory Units</CardDescription>
            <CardTitle className="text-3xl">{totalUnits}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Combined stock across all variants
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Low / Out of Stock</CardDescription>
            <CardTitle className="text-3xl">{attentionCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Products with 5 or fewer units left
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
                placeholder="Search products, notes, or sizes..."
                className="h-10 pl-9 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-52">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="uncategorized">Uncategorized</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={stockFilter}
                onValueChange={(val) => setStockFilter(val as StockFilter)}
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Stock status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stock Levels</SelectItem>
                  <SelectItem value="in-stock">Healthy (&gt; 5)</SelectItem>
                  <SelectItem value="low-stock">Low Stock (1-5)</SelectItem>
                  <SelectItem value="sold-out">Sold Out (0)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="table">
                <TableIcon className="h-4 w-4" />
                Table View ({filteredProducts.length})
              </TabsTrigger>
              <TabsTrigger value="grid">
                <LayoutGrid className="h-4 w-4" />
                Catalog Grid
              </TabsTrigger>
            </TabsList>

            <TabsContent value="table">
              <div className="rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Base Price</TableHead>
                      <TableHead>Sizes</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-10 text-center text-muted-foreground"
                        >
                          No matching products found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredProducts.map((prod) => {
                        const category = prod.categoryId
                          ? categoryById[prod.categoryId]
                          : null;
                        const totalStock = getProductStock(prod);

                        return (
                          <TableRow key={prod.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                {prod.images[0] ? (
                                  <img
                                    src={prod.images[0]}
                                    alt={prod.name}
                                    className="h-12 w-12 shrink-0 rounded-lg border border-border object-cover"
                                  />
                                ) : (
                                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-border bg-muted text-muted-foreground">
                                    <Package className="h-4 w-4" />
                                  </div>
                                )}
                                <div className="min-w-0 max-w-xs">
                                  <p className="truncate font-semibold text-foreground">
                                    {prod.name}
                                  </p>
                                  <p className="line-clamp-1 text-xs text-muted-foreground">
                                    {prod.description}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {category ? (
                                <Badge variant="secondary">
                                  {category.name}
                                </Badge>
                              ) : (
                                <Badge variant="outline">Uncategorized</Badge>
                              )}
                            </TableCell>
                            <TableCell className="font-semibold text-primary">
                              ৳{prod.price.toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {prod.sizes.map((size) => (
                                  <span
                                    key={size.id}
                                    className="rounded border border-border bg-secondary/50 px-1.5 py-0.5 text-[11px] font-medium"
                                  >
                                    {size.name} ({size.quantity})
                                  </span>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>{renderStockBadge(totalStock)}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setInspectTarget(prod)}
                                  title="Inspect product"
                                  className="h-8 w-8"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openEditModal(prod)}
                                  title="Edit product"
                                  className="h-8 w-8"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setDeleteTarget(prod)}
                                  title="Delete product"
                                  className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="grid">
              {filteredProducts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  No matching products found.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((prod) => {
                    const category = prod.categoryId
                      ? categoryById[prod.categoryId]
                      : null;
                    const totalStock = getProductStock(prod);
                    return (
                      <Card key={prod.id} className="overflow-hidden">
                        <div className="relative h-44 w-full overflow-hidden border-b border-border bg-muted">
                          {prod.images[0] ? (
                            <img
                              src={prod.images[0]}
                              alt={prod.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="grid h-full place-items-center text-muted-foreground">
                              <Package className="h-8 w-8" />
                            </div>
                          )}
                          <div className="absolute right-3 top-3">
                            {renderStockBadge(totalStock)}
                          </div>
                        </div>

                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-lg">
                              {prod.name}
                            </CardTitle>
                            <span className="shrink-0 font-bold text-primary">
                              ৳{prod.price.toLocaleString()}
                            </span>
                          </div>
                          <CardDescription>
                            {category ? category.name : "Uncategorized"} ·{" "}
                            {prod.sizes.length} sizes
                          </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-3">
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            {prod.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {prod.sizes.map((size) => (
                              <Badge key={size.id} variant="outline">
                                {size.name}: ৳{size.price.toLocaleString()}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => setInspectTarget(prod)}
                            >
                              Inspect
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              className="flex-1"
                              onClick={() => openEditModal(prod)}
                            >
                              Edit
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingProduct={editingProduct}
      />

      <ProductInspectorSheet
        product={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => !open && setInspectTarget(null)}
        onEdit={openEditModal}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
            <DialogDescription>
              Remove{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name}
              </span>{" "}
              and its {deleteTarget?.sizes.length ?? 0} size variants from the
              mock catalog?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (deleteTarget) {
                  deleteProduct(deleteTarget.id);
                  if (inspectTarget?.id === deleteTarget.id) {
                    setInspectTarget(null);
                  }
                }
                setDeleteTarget(null);
              }}
            >
              Delete Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminProductsPage;
