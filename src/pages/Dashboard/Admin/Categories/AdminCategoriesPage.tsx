import React, { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  ChevronDown,
  ChevronRight,
  Eye,
  FolderPlus,
  FolderTree,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sprout,
  Table as TableIcon,
  Trash2,
} from "lucide-react";
import { RefreshButton } from "@/components/dashboard/RefreshButton";
import { PaginationBar } from "@/components/shared/PaginationBar";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  ApiCategory,
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
  useGetPaginatedCategoriesQuery,
  useGetRootCategoriesQuery,
} from "@/store/features/catalog/categoryApi";
import { useGetProductsQuery } from "@/store/features/catalog/productApi";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { CategoryInspectorSheet } from "./CategoryInspectorSheet";
import { MoveCategoryDialog } from "./MoveCategoryDialog";

type ScopeFilter = "all" | "roots" | "subcategories";

interface BuiltTreeNode extends ApiCategory {
  depth: number;
  directProductCount: number;
  totalProductCount: number;
  childrenNodes: BuiltTreeNode[];
}

const AdminCategoriesPage: React.FC = () => {
  const {
    data: categories = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetCategoriesQuery();
  const { data: rootCategories = [] } = useGetRootCategoriesQuery();
  const { data: products = [] } = useGetProductsQuery();
  const [deleteCategory, { isLoading: isDeleting }] =
    useDeleteCategoryMutation();

  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>("all");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("tree");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const backendScope =
    scopeFilter === "roots"
      ? "root"
      : scopeFilter === "subcategories"
        ? "sub"
        : "all";

  const {
    data: paginatedCategoriesRes,
    isLoading: isLoadingTable,
    isFetching: isFetchingTable,
    refetch: refetchPaginatedCategories,
  } = useGetPaginatedCategoriesQuery({
    page,
    limit: 10,
    search: search.trim() || undefined,
    scope: backendScope,
  });

  const paginatedCategories = paginatedCategoriesRes?.data ?? [];
  const tableMeta = paginatedCategoriesRes?.meta ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPage: 1,
  };

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ApiCategory | null>(
    null,
  );
  const [defaultParentId, setDefaultParentId] = useState<string | null>(null);

  const [moveTarget, setMoveTarget] = useState<ApiCategory | null>(null);
  const [inspectTarget, setInspectTarget] = useState<ApiCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiCategory | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const categoryById = useMemo(() => {
    const map: Record<string, ApiCategory> = {};
    for (const c of categories) {
      map[c.id] = c;
    }
    return map;
  }, [categories]);

  const productCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      if (p.categoryId) {
        map[p.categoryId] = (map[p.categoryId] ?? 0) + 1;
      }
    }
    return map;
  }, [products]);

  const treeNodes = useMemo<BuiltTreeNode[]>(() => {
    const build = (
      cat: ApiCategory,
      depth: number,
      visited: Set<string>,
    ): BuiltTreeNode => {
      visited.add(cat.id);
      const children = categories
        .filter((c) => c.parentId === cat.id && !visited.has(c.id))
        .map((child) => build(child, depth + 1, new Set(visited)));
      const directProductCount = productCountMap[cat.id] ?? 0;
      const totalProductCount =
        directProductCount +
        children.reduce((sum, item) => sum + item.totalProductCount, 0);

      return {
        ...cat,
        depth,
        directProductCount,
        totalProductCount,
        childrenNodes: children,
      };
    };

    return categories
      .filter((c) => !c.parentId || !categoryById[c.parentId])
      .map((root) => build(root, 0, new Set()));
  }, [categories, categoryById, productCountMap]);

  const totalSubcategories = categories.filter((c) => Boolean(c.parentId)).length;

  const isExpanded = (id: string) => expandedIds[id] ?? true;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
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

  const openEditModal = (category: ApiCategory) => {
    setEditingCategory(category);
    setDefaultParentId(null);
    setFormOpen(true);
  };

  const treeMatchesQuery = (node: BuiltTreeNode, query: string): boolean => {
    if (!query) return true;
    const hit =
      node.name.toLowerCase().includes(query) ||
      node.slug.toLowerCase().includes(query);
    return (
      hit || node.childrenNodes.some((child) => treeMatchesQuery(child, query))
    );
  };

  const renderTreeNode = (node: BuiltTreeNode): React.ReactNode => {
    const query = search.trim().toLowerCase();
    if (!treeMatchesQuery(node, query)) return null;
    const hasChildren = node.childrenNodes.length > 0;
    const expanded = isExpanded(node.id);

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
              aria-label={expanded ? "Collapse branch" : "Expand branch"}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border bg-secondary/50 text-foreground disabled:opacity-35"
            >
              {hasChildren ? (
                expanded ? (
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
                {!node.parentId && <Badge variant="secondary">Root</Badge>}
              </div>
              <p className="line-clamp-1 text-xs text-muted-foreground">
                {node.description || "No description provided."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-md border border-border bg-secondary/40 px-2 py-1">
                {node.childrenNodes.length} children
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
                onClick={() => {
                  setDeleteError(null);
                  setDeleteTarget(node);
                }}
                title="Delete category"
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {hasChildren && expanded && (
          <div className="space-y-2">
            {node.childrenNodes.map((child) => renderTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteCategory(deleteTarget.id).unwrap();
      if (inspectTarget?.id === deleteTarget.id) {
        setInspectTarget(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(
        extractApiErrorMessage(err, "Failed to delete category."),
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Category Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage live nursery categories, nested subcategories, cover uploads,
            and tree placement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <RefreshButton
            onRefresh={() =>
              void Promise.all([refetch(), refetchPaginatedCategories()])
            }
            isFetching={isFetching || isFetchingTable}
            title="Refresh categories"
          />
          <Button onClick={() => openCreateModal(null)} className="gap-2">
            <Plus className="h-4 w-4" />
            New Category
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Categories</CardDescription>
            <CardTitle className="text-3xl">{categories.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Live categories in backend
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Root Categories</CardDescription>
            <CardTitle className="text-3xl">{rootCategories.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Top-level departments
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Subcategories</CardDescription>
            <CardTitle className="text-3xl">{totalSubcategories}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Nested under parent nodes
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Linked Products</CardDescription>
            <CardTitle className="text-3xl">{products.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Total catalog items
          </CardContent>
        </Card>
      </div>

      {isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <span>
            {extractApiErrorMessage(
              error,
              "Could not load categories from the backend.",
            )}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => {
                    setPage(1);
                    setSearch(e.target.value);
                  }}
                  placeholder="Search categories or slugs..."
                  className="h-10 pl-9 text-sm placeholder:text-muted-foreground"
                />
              </div>

              <Select
                value={scopeFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setScopeFilter(val as ScopeFilter);
                }}
              >
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter scope" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="roots">Root Categories Only</SelectItem>
                  <SelectItem value="subcategories">
                    Subcategories Only
                  </SelectItem>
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
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={`cat-skel-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-border p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-7 w-7 rounded-md" />
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-7 w-20 rounded-md" />
                    <Skeleton className="h-8 w-24 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="tree">
                  <FolderTree className="h-4 w-4" />
                  Tree View
                </TabsTrigger>
                <TabsTrigger value="table">
                  <TableIcon className="h-4 w-4" />
                  Table View ({tableMeta.total})
                </TabsTrigger>
                <TabsTrigger value="roots">
                  <Layers className="h-4 w-4" />
                  Root Collections ({rootCategories.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="tree" className="space-y-2.5">
                {treeNodes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                    No categories in database yet. Create your first root
                    category to begin.
                  </div>
                ) : (
                  treeNodes.map((node) => renderTreeNode(node))
                )}
              </TabsContent>

              <TabsContent value="table" className="space-y-4">
                {isLoadingTable || isFetchingTable ? (
                  <div className="space-y-3 rounded-xl border border-border p-4">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <div
                        key={`cat-table-skel-${idx}`}
                        className="grid grid-cols-5 items-center gap-3 py-2"
                      >
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-10 w-10 rounded-lg" />
                          <div className="space-y-1.5">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-3 w-20" />
                          </div>
                        </div>
                        <Skeleton className="h-5 w-16" />
                        <Skeleton className="h-4 w-8" />
                        <Skeleton className="h-4 w-8" />
                        <Skeleton className="ml-auto h-8 w-24" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Category</TableHead>
                          <TableHead>Parent</TableHead>
                          <TableHead>Children</TableHead>
                          <TableHead>Products</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedCategories.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={5}
                              className="py-10 text-center text-muted-foreground"
                            >
                              No matching categories found.
                            </TableCell>
                          </TableRow>
                        ) : (
                          paginatedCategories.map((cat) => {
                            const parent = cat.parentId
                              ? (categoryById[cat.parentId] ?? cat.parent)
                              : cat.parent;
                            const childrenCount =
                              cat._count?.children ??
                              cat.children?.length ??
                              categories.filter((c) => c.parentId === cat.id)
                                .length;
                            const directProducts =
                              cat._count?.products ??
                              productCountMap[cat.id] ??
                              0;

                            return (
                              <TableRow key={cat.id}>
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    {cat.image ? (
                                      <img
                                        src={cat.image}
                                        alt={cat.name}
                                        className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
                                      />
                                    ) : (
                                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border bg-muted text-muted-foreground">
                                        <FolderTree className="h-4 w-4" />
                                      </div>
                                    )}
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
                                    <span className="text-xs font-medium text-foreground">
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
                                  {directProducts}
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
                                      onClick={() => {
                                        setDeleteError(null);
                                        setDeleteTarget(cat);
                                      }}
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
                )}

                <PaginationBar
                  page={tableMeta.page}
                  totalPages={tableMeta.totalPage}
                  totalItems={tableMeta.total}
                  isFetching={isFetchingTable}
                  onPageChange={setPage}
                />
              </TabsContent>

              <TabsContent value="roots">
                {rootCategories.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                    No root categories found.
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {rootCategories.map((root) => {
                      const childCount =
                        root._count?.children ??
                        categories.filter((c) => c.parentId === root.id).length;
                      const prodCount =
                        root._count?.products ?? productCountMap[root.id] ?? 0;

                      return (
                        <Card key={root.id} className="overflow-hidden">
                          <div className="h-32 w-full overflow-hidden border-b border-border bg-muted">
                            {root.image ? (
                              <img
                                src={root.image}
                                alt={root.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="grid h-full place-items-center text-muted-foreground">
                                <FolderTree className="h-8 w-8" />
                              </div>
                            )}
                          </div>
                          <CardHeader className="pb-2">
                            <CardTitle className="text-lg">
                              {root.name}
                            </CardTitle>
                            <p className="font-mono text-xs text-muted-foreground">
                              /{root.slug}
                            </p>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <p className="line-clamp-2 text-xs text-muted-foreground">
                              {root.description || "No description"}
                            </p>
                            <div className="flex items-center justify-between text-xs font-medium">
                              <span>{childCount} subcategories</span>
                              <span className="text-primary">
                                {prodCount} direct products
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
                )}
              </TabsContent>
            </Tabs>
          )}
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
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name}
              </span>
              ? Note: categories with existing subcategories or products must be
              emptied or moved first.
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {deleteError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteTarget(null);
                setDeleteError(null);
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="gap-2"
            >
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCategoriesPage;
