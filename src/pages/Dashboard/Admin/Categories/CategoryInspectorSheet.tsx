import React, { useState } from "react";
import { ChevronRight, FolderTree, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useAdminCatalog } from "@/context/adminCatalogStore";
import { AdminCategory } from "@/types/dashboard";

interface CategoryInspectorSheetProps {
  category: AdminCategory | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectCategory: (category: AdminCategory) => void;
}

export const CategoryInspectorSheet: React.FC<CategoryInspectorSheetProps> = ({
  category,
  open,
  onOpenChange,
  onSelectCategory,
}) => {
  const {
    getCategoryPath,
    getCategoryChildren,
    getProductsByCategory,
    getCategoryDirectProductCount,
    getCategoryTotalProductCount,
  } = useAdminCatalog();
  const [includeSubcategories, setIncludeSubcategories] = useState(true);

  if (!category) return null;

  const path = getCategoryPath(category.id);
  const children = getCategoryChildren(category.id);
  const directCount = getCategoryDirectProductCount(category.id);
  const totalCount = getCategoryTotalProductCount(category.id);
  const linkedProducts = getProductsByCategory(
    category.id,
    includeSubcategories,
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="text-left">
          <div className="flex items-center gap-2 pr-8">
            <Badge variant={category.isActive ? "success" : "outline"}>
              {category.isActive ? "Active" : "Hidden"}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              /{category.slug}
            </span>
          </div>
          <SheetTitle className="pt-1 text-xl">{category.name}</SheetTitle>
          <SheetDescription>
            Inspect hierarchy path, direct subcategories, and linked nursery
            products.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          {category.image && (
            <div className="overflow-hidden rounded-xl border border-border">
              <img
                src={category.image}
                alt={category.name}
                className="h-40 w-full object-cover"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Hierarchy Path
            </p>
            <div className="flex flex-wrap items-center gap-1 text-sm">
              <span className="text-muted-foreground">Root</span>
              {path.map((node) => (
                <React.Fragment key={node.id}>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  <button
                    type="button"
                    onClick={() => onSelectCategory(node)}
                    className={
                      node.id === category.id
                        ? "font-semibold text-primary"
                        : "text-foreground hover:underline"
                    }
                  >
                    {node.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>

          {category.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {category.description}
            </p>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-border bg-secondary/40 p-3">
              <p className="text-xs text-muted-foreground">Subcategories</p>
              <p className="mt-1 text-lg font-bold">{children.length}</p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/40 p-3">
              <p className="text-xs text-muted-foreground">Direct Products</p>
              <p className="mt-1 text-lg font-bold">{directCount}</p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/40 p-3">
              <p className="text-xs text-muted-foreground">With Subtree</p>
              <p className="mt-1 text-lg font-bold">{totalCount}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <FolderTree className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold">
                Child Categories ({children.length})
              </h4>
            </div>
            {children.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No child categories nested under this node.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {children.map((child) => (
                  <Button
                    key={child.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onSelectCategory(child)}
                    className="h-8 text-xs"
                  >
                    {child.name}
                  </Button>
                ))}
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold">
                  Products ({linkedProducts.length})
                </h4>
              </div>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Include subcategories</span>
                <Switch
                  checked={includeSubcategories}
                  onCheckedChange={setIncludeSubcategories}
                  className="h-5 w-9 border border-border data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted"
                />
              </label>
            </div>

            {linkedProducts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No products assigned to this selection yet.
              </p>
            ) : (
              <div className="space-y-2">
                {linkedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-10 w-10 shrink-0 rounded-md object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {product.sizes.length} size variants
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-primary">
                      ৳{product.price.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
