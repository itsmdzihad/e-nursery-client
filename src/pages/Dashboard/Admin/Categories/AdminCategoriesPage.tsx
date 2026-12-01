import React, { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  ChevronDown,
  ChevronRight,
  Eye,
  FolderPlus,
  FolderTree,
  Layers,
  Pencil,
  Plus,
  Search,
  Sprout,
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
import { AdminCategory, CategoryTreeNode } from "@/types/dashboard";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { CategoryInspectorSheet } from "./CategoryInspectorSheet";
import { MoveCategoryDialog } from "./MoveCategoryDialog";

type StatusFilter = "all" | "roots" | "active" | "inactive";

const AdminCategoriesPage: React.FC = () => {
  const {
    categories,
    categoryTree,
    rootCategories,
    categoryById,
    getCategoryPath,
    getCategoryChildren,
    getCategoryDirectProductCount,
    getCategoryTotalProductCount,
    deleteCategory,
  } = useAdminCatalog();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [activeTab, setActiveTab] = useState("tree");

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(categories.map((cat) => [cat.id, true])),
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(
    null,
  );
  const [defaultParentId, setDefaultParentId] = useState<string | null>(null);

  const [moveTarget, setMoveTarget] = useState<AdminCategory | null>(null);
  const [inspectTarget, setInspectTarget] = useState<AdminCategory | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    return categories.filter((cat) => {
      if (statusFilter === "roots" && cat.parentId !== null) return false;
      if (statusFilter === "active" && !cat.isActive) return false;
      if (statusFilter === "inactive" && cat.isActive) return false;

      if (!query) return true;
      return (
        cat.name.toLowerCase().includes(query) ||
        cat.slug.toLowerCase().includes(query) ||
        cat.description.toLowerCase().includes(query)
      );
    });
  }, [categories, search, statusFilter]);

  const totalSubcategories = categories.length - rootCategories.length;
  const activeCount = categories.filter((c) => c.isActive).length;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllExpanded = (expanded: boolean) => {
    setExpandedIds(
      Object.fromEntries(categories.map((cat) => [cat.id, expanded])),
    );
  };

  const openCreateModal = (parentId: string | null = null) => {
    setEditingCategory(null);
    setDefaultParentId(parentId);
    setFormOpen(true);
  };

  const openEditModal = (category: AdminCategory) => {
    setEditingCategory(category);
    setDefaultParentId(null);
    setFormOpen(true);
  };

  const treeMatchesQuery = (node: CategoryTreeNode, query: string): boolean => {
    if (!query) return true;
    const selfHit =
      node.name.toLowerCase().includes(query) ||
      node.slug.toLowerCase().includes(query);
    return selfHit || node.children.some((child) => treeMatchesQuery(child, query));
  };

  const renderTreeNode = (node: CategoryTreeNode): React.ReactNode => {
    const query = search.trim().toLowerCase();
    if (!treeMatchesQuery(node, query)) return null;
    if (statusFilter === "active" && !node.isActive && node.children.length === 0)
      return null;
    if (statusFilter === "inactive" && node.isActive && node.children.length === 0)
      return null;

    const hasChildren = node.children.length > 0;
    const isExpanded = expandedIds[node.id] ?? true;

    return (
      <div key={node.id} className="space-y-2">
        <div
          className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between"
          style={{ marginLeft: `${node.depth * 24}px` }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => hasChildren && toggleExpand(node.id)}
              disabled={!hasChildren}
              aria-label={isExpanded ? "Collapse branch" : "Expand branch"}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border bg-secondary/50 text-foreground disabled:opacity-35"
            >
              {hasChildren ? (
                isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )
              ) : (
                <Sprout className="h-3.5 w-3.5 text-primary" />
              )}
            </button>

            {node.image ? (
              <img
                src={node.image}
                alt={node.name}
                className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
              />
            ) : (
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border bg-muted text-muted-foreground">
                <FolderTree className="h-4 w-4" />
              </div>
            )}

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-foreground">
                  {node.name}
                </span>
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  /{node.slug}
                </span>
                <Badge variant={node.isActive ? "success" : "outline"}>
                  {node.isActive ? "Active" : "Hidden"}
                </Badge>
                {node.parentId === null && (
                  <Badge variant="secondary">Root</Badge>
                )}
              </div>
              <p className="line-clamp-1 text-xs text-muted-foreground">
                {node.description || "No description added yet."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-md border border-border bg-secondary/40 px-2 py-1">
                {node.childrenCount} children
              </span>
              <span className="rounded-md border border-border bg-secondary/40 px-2 py-1">
                {node.directProductCount} direct / {node.totalProductCount} total
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => openCreateModal(node.id)}
                title="Add subcategory"
                className="h-8 px-2 text-xs"
              >
                <FolderPlus className="mr-1 h-3.5 w-3.5" />
                Sub
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setInspectTarget(node)}
                title="Inspect category"
                className="h-8 w-8"
              >
                <Eye className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setMoveTarget(node)}
                title="Move category"
                className="h-8 w-8"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => openEditModal(node)}
                title="Edit category"
                className="h-8 w-8"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setDeleteTarget(node)}
                title="Delete category"
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-2">
            {node.children.map((child) => renderTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  const deleteChildrenCount = deleteTarget
    ? getCategoryChildren(deleteTarget.id).length
    : 0;
  const deleteProductsCount = deleteTarget
    ? getCategoryDirectProductCount(deleteTarget.id)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Category Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize root nursery collections, nested subcategories, URL slugs,
            and category tree placement.
          </p>
        </div>

        <Button onClick={() => openCreateModal(null)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Category
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Categories</CardDescription>
            <CardTitle className="text-3xl">{categories.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Full flat catalog across all depths
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Root Categories</CardDescription>
            <CardTitle className="text-3xl">{rootCategories.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Top-level storefront departments
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Subcategories</CardDescription>
            <CardTitle className="text-3xl">{totalSubcategories}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Nested branches inside parent trees
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Visibility</CardDescription>
            <CardTitle className="text-3xl">
              {activeCount}/{categories.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Published to customer navigation
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search categories or slugs..."
                  className="h-10 pl-9 text-sm placeholder:text-muted-foreground"
                />
              </div>

              <Select
                value={statusFilter}
                onValueChange={(val) => setStatusFilter(val as StatusFilter)}
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Filter scope" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="roots">Root Categories Only</SelectItem>
                  <SelectItem value="active">Active Only</SelectItem>
                  <SelectItem value="inactive">Hidden Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {activeTab === "tree" && (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAllExpanded(true)}
                >
                  Expand All
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAllExpanded(false)}
                >
                  Collapse All
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="tree">
                <FolderTree className="h-4 w-4" />
                Tree View
              </TabsTrigger>
              <TabsTrigger value="table">
                <TableIcon className="h-4 w-4" />
                Table View ({filteredCategories.length})
              </TabsTrigger>
              <TabsTrigger value="roots">
                <Layers className="h-4 w-4" />
                Root Collections ({rootCategories.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tree" className="space-y-2.5">
              {categoryTree.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  No categories yet. Create your first root category to begin.
                </div>
              ) : (
                categoryTree.map((node) => renderTreeNode(node))
              )}
            </TabsContent>

            <TabsContent value="table">
              <div className="rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Parent</TableHead>
                      <TableHead>Children</TableHead>
                      <TableHead>Products</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCategories.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-10 text-center text-muted-foreground"
                        >
                          No matching categories found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCategories.map((cat) => {
                        const parent = cat.parentId
                          ? categoryById[cat.parentId]
                          : null;
                        const pathLabel = getCategoryPath(cat.id)
                          .map((item) => item.name)
                          .join(" / ");
                        const childrenCount = getCategoryChildren(cat.id).length;
                        const directProducts = getCategoryDirectProductCount(
                          cat.id,
                        );
                        const totalProducts = getCategoryTotalProductCount(
                          cat.id,
                        );

                        return (
                          <TableRow key={cat.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <img
                                  src={cat.image}
                                  alt={cat.name}
                                  className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="font-semibold text-foreground">
                                    {cat.name}
                                  </p>
                                  <p className="font-mono text-xs text-muted-foreground">
                                    /{cat.slug}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {parent ? (
                                <span
                                  title={pathLabel}
                                  className="text-xs font-medium text-foreground"
                                >
                                  {parent.name}
                                </span>
                              ) : (
                                <Badge variant="secondary">Root</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm">
                              {childrenCount}
                            </TableCell>
                            <TableCell className="text-sm">
                              {directProducts} direct{" "}
                              <span className="text-xs text-muted-foreground">
                                ({totalProducts} subtree)
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={cat.isActive ? "success" : "outline"}
                              >
                                {cat.isActive ? "Active" : "Hidden"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setInspectTarget(cat)}
                                  title="Inspect"
                                  className="h-8 w-8"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setMoveTarget(cat)}
                                  title="Move"
                                  className="h-8 w-8"
                                >
                                  <ArrowRightLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openEditModal(cat)}
                                  title="Edit"
                                  className="h-8 w-8"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setDeleteTarget(cat)}
                                  title="Delete"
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

            <TabsContent value="roots">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rootCategories.map((root) => {
                  const childCount = getCategoryChildren(root.id).length;
                  const totalProducts = getCategoryTotalProductCount(root.id);
                  return (
                    <Card key={root.id} className="overflow-hidden">
                      <div className="h-32 w-full overflow-hidden border-b border-border bg-muted">
                        <img
                          src={root.image}
                          alt={root.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <CardTitle className="text-lg">{root.name}</CardTitle>
                            <p className="font-mono text-xs text-muted-foreground">
                              /{root.slug}
                            </p>
                          </div>
                          <Badge
                            variant={root.isActive ? "success" : "outline"}
                          >
                            {root.isActive ? "Active" : "Hidden"}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {root.description}
                        </p>
                        <div className="flex items-center justify-between text-xs font-medium">
                          <span>{childCount} subcategories</span>
                          <span className="text-primary">
                            {totalProducts} products
                          </span>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() => setInspectTarget(root)}
                          >
                            Inspect
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            className="flex-1"
                            onClick={() => openCreateModal(root.id)}
                          >
                            + Subcategory
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingCategory={editingCategory}
        defaultParentId={defaultParentId}
      />

      <MoveCategoryDialog
        category={moveTarget}
        open={Boolean(moveTarget)}
        onOpenChange={(open) => !open && setMoveTarget(null)}
      />

      <CategoryInspectorSheet
        category={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => !open && setInspectTarget(null)}
        onSelectCategory={(next) => setInspectTarget(next)}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-lg border border-border bg-secondary/40 p-3 text-xs text-muted-foreground">
            <p>
              • {deleteChildrenCount} direct subcategories will be promoted to{" "}
              {deleteTarget?.parentId ? "its parent category" : "root level"}.
            </p>
            <p className="mt-1">
              • {deleteProductsCount} directly assigned products will be
              reassigned safely.
            </p>
          </div>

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
                  deleteCategory(deleteTarget.id);
                  if (inspectTarget?.id === deleteTarget.id) {
                    setInspectTarget(null);
                  }
                }
                setDeleteTarget(null);
              }}
            >
              Delete Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCategoriesPage;
