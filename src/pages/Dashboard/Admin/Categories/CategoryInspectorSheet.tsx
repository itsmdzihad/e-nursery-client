import React, { useState } from "react";
import { FolderTree, Loader2, Package } from "lucide-react";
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
import {
  ApiCategory,
  useGetCategoryChildrenQuery,
  useGetSingleCategoryQuery,
} from "@/store/features/catalog/categoryApi";
import {
  getProductBasePrice,
  useGetProductsByCategoryQuery,
} from "@/store/features/catalog/productApi";

interface CategoryInspectorSheetProps {
  category: ApiCategory | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectCategory: (category: ApiCategory) => void;
}

export const CategoryInspectorSheet: React.FC<CategoryInspectorSheetProps> = ({
  category,
  open,
  onOpenChange,
  onSelectCategory,
}) => {
  const [includeSubcategories, setIncludeSubcategories] = useState(true);

  const categoryId = category?.id ?? "";
  const { data: detail } = useGetSingleCategoryQuery(categoryId, {
    skip: !open || !categoryId,
  });
  const { data: children = [] } = useGetCategoryChildrenQuery(categoryId, {
    skip: !open || !categoryId,
  });
  const { data: linkedProducts = [], isFetching: loadingProducts } =
    useGetProductsByCategoryQuery(
      { categoryId, includeSubcategories },
      { skip: !open || !categoryId },
    );

  if (!category) return null;

  const activeCategory = detail ?? category;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="text-left">
          <div className="flex items-center gap-2 pr-8">
            <Badge variant="secondary">
              {activeCategory.parent ? activeCategory.parent.name : "Root"}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              /{activeCategory.slug}
            </span>
          </div>
          <SheetTitle className="pt-1 text-xl">
            {activeCategory.name}
          </SheetTitle>
          <SheetDescription>
            Live category details, child branches, and linked nursery products.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          {activeCategory.image && (
            <div className="overflow-hidden rounded-xl border border-border">
              <img
                src={activeCategory.image}
                alt={activeCategory.name}
                className="h-40 w-full object-cover"
              />
            </div>
          )}

          {activeCategory.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {activeCategory.description}
            </p>
          )}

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

            {loadingProducts ? (
              <div className="flex items-center justify-center gap-2 rounded-lg border border-border p-6 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading products...
              </div>
            ) : linkedProducts.length === 0 ? (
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
                      {product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-10 w-10 shrink-0 rounded-md object-cover"
                        />
                      ) : (
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                          <Package className="h-4 w-4" />
                        </div>
                      )}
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
                      ৳{getProductBasePrice(product).toLocaleString()}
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
