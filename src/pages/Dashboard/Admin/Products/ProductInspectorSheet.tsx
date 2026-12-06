import React, { useState } from "react";
import { Layers, Loader2, Package, Trash2 } from "lucide-react";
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
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  ApiProduct,
  getProductBasePrice,
  useDeleteProductSizeMutation,
  useGetProductByIdQuery,
} from "@/store/features/catalog/productApi";

interface ProductInspectorSheetProps {
  product: ApiProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (product: ApiProduct) => void;
}

export const ProductInspectorSheet: React.FC<ProductInspectorSheetProps> = ({
  product,
  open,
  onOpenChange,
  onEdit,
}) => {
  const { data: freshProduct } = useGetProductByIdQuery(product?.id ?? "", {
    skip: !open || !product?.id,
  });
  const [deleteProductSize, { isLoading: isDeletingSize }] =
    useDeleteProductSizeMutation();
  const [sizeError, setSizeError] = useState<string | null>(null);

  if (!product) return null;

  const liveProduct = freshProduct ?? product;
  const totalStock = liveProduct.sizes.reduce((sum, s) => sum + s.quantity, 0);

  const handleDeleteSize = async (sizeId: string) => {
    setSizeError(null);
    try {
      await deleteProductSize(sizeId).unwrap();
    } catch (err) {
      setSizeError(
        extractApiErrorMessage(err, "Failed to delete size variant."),
      );
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <Badge
              variant={
                totalStock === 0
                  ? "destructive"
                  : totalStock <= 5
                    ? "warning"
                    : "success"
              }
            >
              {totalStock === 0
                ? "Sold Out"
                : totalStock <= 5
                  ? `Low Stock (${totalStock})`
                  : `${totalStock} Units in Stock`}
            </Badge>
            <span className="font-mono text-[11px] text-muted-foreground">
              {liveProduct.id.slice(0, 12)}...
            </span>
          </div>
          <SheetTitle className="pt-1 text-xl">{liveProduct.name}</SheetTitle>
          <SheetDescription>
            {liveProduct.category?.name ?? "Uncategorized"}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          {liveProduct.images.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {liveProduct.images.map((img, index) => (
                <div
                  key={`${img}-${index}`}
                  className={
                    index === 0
                      ? "col-span-3 overflow-hidden rounded-xl border border-border"
                      : "overflow-hidden rounded-lg border border-border"
                  }
                >
                  <img
                    src={img}
                    alt={`${liveProduct.name} ${index + 1}`}
                    className={
                      index === 0
                        ? "h-48 w-full object-cover"
                        : "h-20 w-full object-cover"
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid h-36 place-items-center rounded-xl border border-dashed border-border bg-muted/40 text-muted-foreground">
              <Package className="h-8 w-8" />
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 p-4">
            <div>
              <p className="text-xs text-muted-foreground">
                Base Price (Lowest Size)
              </p>
              <p className="text-2xl font-bold text-primary">
                ৳{getProductBasePrice(liveProduct).toLocaleString()}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onEdit(liveProduct);
              }}
            >
              Edit Product
            </Button>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Botanical Description
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {liveProduct.description || "No description provided."}
            </p>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold">
                  Size Variants ({liveProduct.sizes.length})
                </h4>
              </div>
              {isDeletingSize && (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              )}
            </div>

            {sizeError && (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {sizeError}
              </p>
            )}

            {liveProduct.sizes.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No size variants available.
              </p>
            ) : (
              <div className="space-y-2.5">
                {liveProduct.sizes.map((size) => (
                  <div
                    key={size.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {size.images[0] ? (
                        <img
                          src={size.images[0]}
                          alt={size.name}
                          className="h-11 w-11 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-border bg-muted text-xs text-muted-foreground">
                          IMG
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">
                          {size.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ৳{size.price.toLocaleString()} ·{" "}
                          <span
                            className={
                              size.quantity === 0
                                ? "font-medium text-destructive"
                                : ""
                            }
                          >
                            {size.quantity} in stock
                          </span>
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isDeletingSize}
                      onClick={() => void handleDeleteSize(size.id)}
                      title="Delete size variant"
                      className="h-8 w-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
