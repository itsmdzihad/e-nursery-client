import React, { useState } from "react";
import { Heart, Loader2, Package, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/hooks/useCart";
import {
  getStorefrontProductPrice,
  useGetProductsQuery,
} from "@/store/features/catalog/productApi";
import {
  clearWishlist,
  removeWishlistItem,
  selectWishlistItems,
} from "@/store/features/wishlist/wishlistSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const WishlistPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const wishlistItems = useAppSelector(selectWishlistItems);
  const { data: products = [] } = useGetProductsQuery();
  const { addToCart, isMutating } = useCart();
  const [addingProductId, setAddingProductId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleMoveToBasket = async (productId: string) => {
    setNotice(null);
    const liveProduct = products.find((p) => p.id === productId);
    if (!liveProduct) {
      setNotice("Open the product page to pick an available size variant.");
      return;
    }
    setAddingProductId(productId);
    try {
      const res = await addToCart({ product: liveProduct, quantity: 1 });
      if (!res.ok && res.message) {
        setNotice(res.message);
      }
    } finally {
      setAddingProductId(null);
    }
  };

  return (
    <main className="bg-white text-[#13231c]">
      <section className="mx-auto max-w-[1400px] px-4 py-12 lg:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Wishlist ({wishlistItems.length})
            </h1>
            <p className="mt-2 text-sm text-[#6b6f68] dark:text-[#b9c8bd]">
              Your saved nursery trees, shrubs, and plants ready whenever you
              want to add them to basket.
            </p>
          </div>
          {wishlistItems.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => dispatch(clearWishlist())}
              className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Clear Wishlist
            </Button>
          )}
        </div>

        {notice && (
          <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive">
            {notice}
          </p>
        )}

        {wishlistItems.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#d9ddd5] bg-[#f7f8f3] p-12 text-center dark:border-[#315341] dark:bg-[#14241d]">
            <Heart className="size-12 text-[#173f2d] dark:text-[#63d857]" />
            <h2 className="mt-4 text-2xl font-bold">Your wishlist is empty</h2>
            <p className="mt-2 max-w-md text-sm text-[#6b6f68] dark:text-[#b9c8bd]">
              Tap the heart icon on any plant card to save your favorites here.
            </p>
            <Button asChild className="mt-6">
              <Link to="/products">Explore Nursery Plants</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {wishlistItems.map((item) => {
              const liveProduct = products.find((p) => p.id === item.productId);
              const displayPrice = liveProduct
                ? getStorefrontProductPrice(liveProduct)
                : item.price;

              return (
              <Card key={item.productId} className="overflow-hidden">
                <Link
                  to={`/products/${item.productId}`}
                  className="block aspect-square bg-[#eef0e9]"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-muted-foreground">
                      <Package className="size-10" />
                    </div>
                  )}
                </Link>
                <CardContent className="space-y-3 p-4">
                  <div>
                    {item.categoryName && (
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                        {item.categoryName}
                      </p>
                    )}
                    <Link
                      to={`/products/${item.productId}`}
                      className="line-clamp-1 text-base font-bold hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 font-bold text-[#173f2d] dark:text-[#63d857]">
                      ৳{displayPrice.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={isMutating || addingProductId === item.productId}
                      onClick={() => void handleMoveToBasket(item.productId)}
                      className="flex-1 gap-1.5"
                    >
                      {addingProductId === item.productId ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ShoppingBag className="h-3.5 w-3.5" />
                      )}
                      Add to Basket
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={() =>
                        dispatch(removeWishlistItem(item.productId))
                      }
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default WishlistPage;
