import {
  ArrowRight,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/useCart";
import CartPriceTag from "./Components/CartPriceTag";

const STANDARD_DELIVERY_FEE = 60;

const Cart = () => {
  const navigate = useNavigate();
  const {
    items,
    totalItems,
    subtotal,
    isLoading,
    isMutating,
    updateQuantity,
    removeItem,
    clearAll,
  } = useCart();

  const [actionError, setActionError] = useState<string | null>(null);

  const estimatedTotal = items.length > 0 ? subtotal + STANDARD_DELIVERY_FEE : 0;

  return (
    <main className="bg-white text-[#13231c]">
      <section className="mx-auto max-w-[1400px] px-4 py-12 lg:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Shopping Basket
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#6b6f68] dark:text-[#b9c8bd]">
              Review your selected plants, update variant quantities, and proceed
              to checkout with live stock validation.
            </p>
          </div>
          {items.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isMutating}
              onClick={async () => {
                setActionError(null);
                const res = await clearAll();
                if (!res.ok && res.message) setActionError(res.message);
              }}
              className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Clear Basket
            </Button>
          )}
        </div>

        {actionError && (
          <div className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {actionError}
          </div>
        )}

        {isLoading ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_0.9fr]">
            <div className="space-y-4">
              {[1, 2, 3].map((idx) => (
                <Card key={idx}>
                  <CardContent className="flex items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-4">
                      <Skeleton className="size-24 rounded-lg" />
                      <div className="space-y-2">
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                    </div>
                    <Skeleton className="h-9 w-28" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <Card className="h-fit">
              <CardHeader>
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-11 w-full" />
              </CardContent>
            </Card>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#d9ddd5] bg-[#f7f8f3] p-12 text-center dark:border-[#315341] dark:bg-[#14241d]">
            <ShoppingBag className="size-12 text-[#173f2d] dark:text-[#63d857]" />
            <h2 className="mt-4 text-2xl font-bold">Your cart is empty</h2>
            <p className="mt-2 max-w-md text-sm text-[#6b6f68] dark:text-[#b9c8bd]">
              Explore our live nursery catalog to add trees, shrubs, and hedging
              to your basket.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex h-11 items-center rounded-md bg-[#173f2d] px-6 font-bold text-white dark:bg-[#63d857] dark:text-[#06100b]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_0.9fr]">
            <div className="space-y-4">
              {items.map((item) => (
                <Card key={item.key}>
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      <Link
                        to={`/products/${item.productId}`}
                        className="shrink-0 overflow-hidden rounded-lg bg-[#eef0e9]"
                      >
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="size-24 object-cover"
                          />
                        ) : (
                          <div className="grid size-24 place-items-center text-muted-foreground">
                            <Package className="size-8" />
                          </div>
                        )}
                      </Link>
                      <div className="min-w-0 space-y-1">
                        <Link
                          to={`/products/${item.productId}`}
                          className="line-clamp-1 text-base font-bold hover:text-primary"
                        >
                          {item.productName}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline">{item.sizeName}</Badge>
                          <span className="text-xs text-muted-foreground">
                            ৳{item.price.toLocaleString()} each
                          </span>
                          {item.stock > 0 && (
                            <span className="text-xs text-muted-foreground">
                              • {item.stock} in stock
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5">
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
                          className="rounded p-1 hover:bg-secondary disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="min-w-[24px] text-center text-sm font-bold">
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
                          className="rounded p-1 hover:bg-secondary disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>

                      <p className="min-w-[92px] text-right text-base font-bold text-[#173f2d] dark:text-[#63d857]">
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </p>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isMutating}
                        onClick={async () => {
                          setActionError(null);
                          const res = await removeItem(item);
                          if (!res.ok && res.message) {
                            setActionError(res.message);
                          }
                        }}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
                <CardDescription>
                  {totalItems} item(s) currently in your basket
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1 text-sm">
                  <CartPriceTag
                    name="Subtotal"
                    price={subtotal.toLocaleString()}
                  />
                  <CartPriceTag
                    name="Standard Delivery"
                    price={STANDARD_DELIVERY_FEE.toLocaleString()}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between text-base font-bold">
                  <span>Estimated Total</span>
                  <span className="text-xl text-primary">
                    ৳{estimatedTotal.toLocaleString()}
                  </span>
                </div>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => navigate("/checkout")}
                  className="w-full gap-2"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  asChild
                  className="w-full"
                >
                  <Link to="/products">Continue Shopping</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </section>
    </main>
  );
};

export default Cart;
