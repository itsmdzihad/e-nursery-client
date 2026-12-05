import {
  CheckCircle2,
  Heart,
  Loader2,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/useCart";
import { useGetProductByIdQuery } from "@/store/features/catalog/productApi";
import {
  selectWishlistItems,
  toggleWishlistItem,
} from "@/store/features/wishlist/wishlistSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const ProductDetails = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: product, isLoading, isError } = useGetProductByIdQuery(id, {
    skip: !id,
  });
  const wishlistItems = useAppSelector(selectWishlistItems);
  const { addToCart, isMutating } = useCart();

  const [selectedSizeId, setSelectedSizeId] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  useEffect(() => {
    if (product?.sizes?.length) {
      setSelectedSizeId(product.sizes[0].id);
    } else {
      setSelectedSizeId("");
    }
    setQuantity(1);
  }, [product]);

  if (isLoading) {
    return (
      <main className="bg-white text-[#13231c]">
        <div className="mx-auto max-w-[1400px] px-4 py-12">
          <Skeleton className="mb-8 h-4 w-48" />
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-7 w-32 rounded-full" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-5 w-44" />
              <div className="flex gap-3 pt-4">
                <Skeleton className="h-12 w-28" />
                <Skeleton className="h-12 w-28" />
              </div>
              <Skeleton className="h-24 w-full" />
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (isError || !product) {
    return (
      <main className="bg-white text-[#13231c]">
        <div className="mx-auto max-w-[1400px] px-4 py-24 text-center">
          <h1 className="text-3xl font-bold">Product not found</h1>
          <p className="mt-3 text-[#6b6f68]">
            The requested plant could not be loaded from the catalog.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex h-11 items-center rounded-md bg-[#173f2d] px-6 font-bold text-white"
          >
            Back to Shop
          </Link>
        </div>
      </main>
    );
  }

  const activeSize =
    product.sizes.find((s) => s.id === selectedSizeId) ?? product.sizes[0];
  const displayPrice = activeSize ? activeSize.price : product.price;
  const displayImage =
    activeSize?.images[0] || product.images[0] || "";
  const availableStock = activeSize
    ? activeSize.quantity
    : (product.quantity ?? 0);

  const handleBasketAction = async (goCheckout: boolean) => {
    if (!product) return;
    setCartNotice(null);
    const res = await addToCart({
      product,
      size: activeSize,
      quantity,
      openDrawer: !goCheckout,
    });
    if (!res.ok) {
      setCartNotice(res.message ?? "Could not add item to basket.");
      return;
    }
    if (goCheckout) {
      navigate("/checkout");
    }
  };

  return (
    <main className="bg-white text-[#13231c]">
      <section className="mx-auto max-w-[1400px] px-4 py-12">
        <div className="mb-8 text-sm font-medium">
          <Link to="/" className="text-[#6d7470]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/products" className="text-[#6d7470]">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <span>{product.name}</span>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-lg border border-[#d9ddd5] bg-[#f7f8f3] p-5 dark:border-[#315341] dark:bg-[#14241d]">
            {displayImage ? (
              <img
                src={displayImage}
                alt={product.name}
                className="aspect-square w-full rounded-lg object-cover shadow-xl"
              />
            ) : (
              <div className="grid aspect-square w-full place-items-center rounded-lg bg-muted text-muted-foreground">
                <Package className="size-16" />
              </div>
            )}
          </div>

          <div>
            <span className="inline-flex rounded-full bg-[#b4ff69] px-4 py-1 text-sm font-bold text-[#173f2d]">
              {product.category?.name || "Nursery Collection"}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight">
              {product.name}
            </h1>
            <p className="mt-6 text-3xl font-bold text-[#173f2d]">
              ৳{displayPrice.toLocaleString()}
            </p>
            <div className="mt-5 flex items-center gap-2 text-base font-semibold">
              <CheckCircle2
                size={20}
                className={
                  availableStock > 0 ? "text-[#13b94b]" : "text-red-500"
                }
              />
              <span
                className={
                  availableStock > 0 ? "text-[#13b94b]" : "text-red-500"
                }
              >
                {availableStock > 0 ? "In stock" : "Out of stock"}
              </span>
              <span className="text-[#6b6f68]">
                - {availableStock} available
              </span>
            </div>

            <div className="my-8 h-px bg-[#d9ddd5]" />

            {product.sizes.length > 0 && (
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wide text-[#6b6f68]">
                  Select size
                </h2>
                <div className="mt-3 flex flex-wrap gap-3">
                  {product.sizes.map((size) => {
                    const selected = activeSize?.id === size.id;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => {
                          setSelectedSizeId(size.id);
                          setQuantity((q) =>
                            size.quantity > 0 ? Math.min(q, size.quantity) : 1,
                          );
                          setCartNotice(null);
                        }}
                        className={
                          selected
                            ? "min-w-[104px] rounded-md border border-[#173f2d] bg-[#173f2d] px-5 py-3 font-semibold text-white"
                            : "min-w-[104px] rounded-md border border-[#173f2d] px-5 py-3 font-semibold text-[#173f2d] transition-colors hover:bg-[#173f2d] hover:text-white"
                        }
                      >
                        {size.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-8">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#6b6f68]">
                Select quantity
              </h2>
              <div className="mt-3 inline-flex items-center gap-6 rounded-md border border-[#173f2d] px-3 py-2 text-[#173f2d]">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      availableStock > 0 ? Math.min(availableStock, q + 1) : q + 1,
                    )
                  }
                  disabled={availableStock <= 0 || quantity >= availableStock}
                  className="grid size-10 place-items-center rounded border border-[#173f2d] disabled:opacity-40"
                >
                  <Plus size={18} />
                </button>
                <span className="text-2xl font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="grid size-10 place-items-center rounded border border-[#173f2d]"
                >
                  <Minus size={18} />
                </button>
              </div>
            </div>

            <p className="mt-8 max-w-2xl text-lg leading-8">
              {product.description}
            </p>

            {cartNotice && (
              <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive">
                {cartNotice}
              </p>
            )}

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={availableStock <= 0 || isMutating}
                onClick={() => void handleBasketAction(false)}
                className="flex h-12 items-center justify-center gap-2 bg-[#173f2d] px-6 font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isMutating && <Loader2 className="size-4 animate-spin" />}
                {availableStock <= 0 ? "Out of Stock" : "Add to Basket"}
              </button>
              <button
                type="button"
                disabled={availableStock <= 0 || isMutating}
                onClick={() => void handleBasketAction(true)}
                className="flex h-12 items-center justify-center border border-[#173f2d] px-6 font-bold text-[#173f2d] transition-colors hover:bg-[#173f2d] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg bg-[#eef0e9] p-4">
                <Truck className="text-[#173f2d]" />
                <span className="font-semibold">Nationwide delivery</span>
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-[#eef0e9] p-4">
                <ShieldCheck className="text-[#173f2d]" />
                <span className="font-semibold">1 year plant warranty</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                dispatch(
                  toggleWishlistItem({
                    productId: product.id,
                    name: product.name,
                    image: displayImage,
                    price: displayPrice,
                    categoryName: product.category?.name ?? undefined,
                  }),
                )
              }
              className="mt-5 inline-flex items-center gap-2 font-semibold text-[#173f2d] transition-colors hover:opacity-80"
            >
              <Heart
                size={20}
                className={
                  wishlistItems.some((w) => w.productId === product.id)
                    ? "fill-red-500 text-red-500"
                    : ""
                }
              />
              {wishlistItems.some((w) => w.productId === product.id)
                ? "Saved to wishlist"
                : "Add to wishlist"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProductDetails;
