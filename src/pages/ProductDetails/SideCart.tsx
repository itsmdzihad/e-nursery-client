import { Minus, Package, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/hooks/useCart";
import {
  selectCartDrawerOpen,
  selectLastAddedSizeId,
  setCartDrawerOpen,
} from "@/store/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const SideCart: React.FC = () => {
  const dispatch = useAppDispatch();
  const drawerOpen = useAppSelector(selectCartDrawerOpen);
  const lastAddedSizeId = useAppSelector(selectLastAddedSizeId);
  const {
    items,
    totalItems,
    subtotal,
    isLoading,
    isFetching,
    isMutating,
    updateQuantity,
    removeItem,
  } = useCart();
  const [actionError, setActionError] = useState<string | null>(null);

  const handleClose = () => {
    setActionError(null);
    dispatch(setCartDrawerOpen(false));
  };

  return (
    <Sheet
      open={drawerOpen}
      onOpenChange={(open) => {
        if (!open) setActionError(null);
        dispatch(setCartDrawerOpen(open));
      }}
    >
      <SheetContent className="flex w-full flex-col border-l border-[#d9ddd5] bg-white p-6 text-[#13231c] dark:border-[#315341] dark:bg-[#0f1814] dark:text-[#eef7ef] sm:max-w-[440px]">
        <SheetHeader className="border-b border-border pb-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-2xl font-bold text-[#13b94b]">
            <ShoppingBag className="size-6" />
            Your Basket ({totalItems})
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {items.length === 0 && (isLoading || isFetching) ? (
            <div className="space-y-3">
              {[1, 2].map((idx) => (
                <div
                  key={idx}
                  className="flex gap-3 rounded-xl border border-border p-3"
                >
                  <Skeleton className="size-20 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/3" />
                    <div className="flex items-center justify-between pt-1">
                      <Skeleton className="h-7 w-20" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
              <ShoppingBag className="size-10 text-primary/60" />
              <p>Your basket is currently empty.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const isLatest = item.sizeId === lastAddedSizeId;
                return (
                  <div
                    key={item.key}
                    className={`flex gap-3 rounded-xl border p-3 transition-colors ${
                      isLatest
                        ? "border-primary/60 bg-primary/5"
                        : "border-border bg-card"
                    }`}
                  >
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="size-20 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="grid size-20 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                        <Package className="size-6" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/products/${item.productId}`}
                            onClick={handleClose}
                            className="line-clamp-1 text-sm font-bold hover:text-primary"
                          >
                            {item.productName}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            Size: {item.sizeName}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.productName}`}
                          disabled={isMutating}
                          onClick={async () => {
                            setActionError(null);
                            const res = await removeItem(item);
                            if (!res.ok && res.message) {
                              setActionError(res.message);
                            }
                          }}
                          className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 rounded-md border border-border px-2 py-1 text-xs font-semibold">
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={async () => {
                              setActionError(null);
                              const res = await updateQuantity(
                                item,
                                item.quantity - 1,
                              );
                              if (!res.ok && res.message) {
                                setActionError(res.message);
                              }
                            }}
                            className="p-0.5 hover:text-primary"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="min-w-[16px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={
                              isMutating ||
                              (item.stock > 0 && item.quantity >= item.stock)
                            }
                            onClick={async () => {
                              setActionError(null);
                              const res = await updateQuantity(
                                item,
                                item.quantity + 1,
                              );
                              if (!res.ok && res.message) {
                                setActionError(res.message);
                              }
                            }}
                            className="p-0.5 hover:text-primary disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>

                        <p className="text-sm font-bold text-[#173f2d] dark:text-[#63d857]">
                          ৳{(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {actionError && (
            <p className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {actionError}
            </p>
          )}
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-lg font-bold text-[#173f2d] dark:text-[#63d857]">
              ৳{subtotal.toLocaleString()}
            </span>
          </div>
          <SheetFooter className="grid grid-cols-2 gap-2.5 sm:space-x-0">
            <SheetClose asChild>
              <Button variant="outline" asChild className="w-full">
                <Link to="/shopping-cart" onClick={handleClose}>
                  View Cart
                </Link>
              </Button>
            </SheetClose>
            <Button
              asChild
              disabled={items.length === 0}
              className="w-full"
            >
              <Link to="/checkout" onClick={handleClose}>
                Checkout
              </Link>
            </Button>
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default SideCart;
