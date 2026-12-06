import {
  Grid2X2,
  Grid3X3,
  Heart,
  LayoutGrid,
  Package,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { PaginationBar } from "@/components/shared/PaginationBar";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/useCart";
import { useGetCategoriesQuery } from "@/store/features/catalog/categoryApi";
import {
  ApiProduct,
  getStorefrontProductPrice,
  useGetPaginatedProductsQuery,
} from "@/store/features/catalog/productApi";
import {
  selectWishlistItems,
  toggleWishlistItem,
} from "@/store/features/wishlist/wishlistSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

type GridDensity = "cols-2" | "cols-3" | "cols-5";

const Divider = () => (
  <div className="mx-auto flex max-w-[1380px] items-center gap-4 px-4 py-8">
    <div className="h-px flex-1 bg-[#49d33f]" />
    <BrandLogo variant="mark" className="size-12" />
    <div className="h-px flex-1 bg-[#49d33f]" />
  </div>
);

const GRID_CLASSES: Record<GridDensity, string> = {
  "cols-2": "grid gap-7 sm:grid-cols-2 lg:grid-cols-2",
  "cols-3": "grid gap-7 sm:grid-cols-2 lg:grid-cols-3",
  "cols-5": "grid gap-7 sm:grid-cols-2 lg:grid-cols-5",
};

const Product = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get("search") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";

  const [query, setQuery] = useState(initialSearch);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    initialCategory || "all",
  );
  const [page, setPage] = useState(1);
  const [gridDensity, setGridDensity] = useState<GridDensity>("cols-5");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  useEffect(() => {
    const paramSearch = searchParams.get("search") ?? "";
    const paramCat = searchParams.get("category") ?? "all";
    setQuery(paramSearch);
    setSelectedCategoryId(paramCat || "all");
    setPage(1);
  }, [searchParams]);

  const { data: categories = [] } = useGetCategoriesQuery();
  const {
    data: productsRes,
    isLoading,
    isFetching,
  } = useGetPaginatedProductsQuery({
    page,
    limit: 10,
    search: query,
    categoryId: selectedCategoryId,
  });

  const products = productsRes?.data ?? [];
  const meta = productsRes?.meta ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPage: 1,
  };

  const wishlistItems = useAppSelector(selectWishlistItems);
  const { addToCart, isMutating } = useCart();

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((category) =>
      category.name.toLowerCase().includes(q),
    );
  }, [categories, query]);

  const selectedCategoryName = useMemo(() => {
    if (selectedCategoryId === "all") return null;
    return (
      categories.find((c) => c.id === selectedCategoryId)?.name ?? "Filtered"
    );
  }, [categories, selectedCategoryId]);

  const handleCartAction = async (product: ApiProduct, goCheckout: boolean) => {
    setCartNotice(null);
    const res = await addToCart({
      product,
      quantity: 1,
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

  const handleToggleWishlist = (
    e: React.MouseEvent,
    product: ApiProduct,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(
      toggleWishlistItem({
        productId: product.id,
        name: product.name,
        image: product.images[0] || "",
        price: getStorefrontProductPrice(product),
        categoryName: product.category?.name ?? undefined,
      }),
    );
  };

  const applyFilter = (nextSearch: string, nextCategoryId: string) => {
    setPage(1);
    const nextParams = new URLSearchParams();
    if (nextSearch.trim()) nextParams.set("search", nextSearch.trim());
    if (nextCategoryId && nextCategoryId !== "all") {
      nextParams.set("category", nextCategoryId);
    }
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <main className="bg-white pb-20 text-[#13231c]">
      <section className="mx-auto max-w-[1400px] px-4 pb-14 pt-12">
        <h1 className="text-center text-4xl font-bold">Tree Finder</h1>
        <p className="mx-auto mt-5 max-w-5xl text-center text-lg font-medium leading-8">
          Our tree finder has been specially created to help you find the
          perfect tree, hedge or shrub. Browse live nursery categories and
          varieties currently available in our collection.
        </p>

        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="text-base">
            <Link to="/" className="text-[#6d7470]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-bold">Shop</span>
            {selectedCategoryName && (
              <>
                <span className="mx-2">/</span>
                <span className="text-sm font-semibold text-primary">
                  {selectedCategoryName}
                </span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-6 font-semibold">
            <span>
              Showing : <strong>{products.length}</strong> of{" "}
              <strong>{meta.total}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGridDensity("cols-2")}
                aria-label="2-column grid view"
                title="2-column grid view"
                className={`rounded-md p-1.5 transition-colors ${
                  gridDensity === "cols-2"
                    ? "bg-[#173f2d] text-white dark:bg-[#63d857] dark:text-[#06100b]"
                    : "text-[#8b8f8c] hover:bg-[#eef0e9] hover:text-[#173f2d]"
                }`}
              >
                <Grid2X2 size={18} />
              </button>
              <button
                type="button"
                onClick={() => setGridDensity("cols-3")}
                aria-label="3-column grid view"
                title="3-column grid view"
                className={`rounded-md p-1.5 transition-colors ${
                  gridDensity === "cols-3"
                    ? "bg-[#173f2d] text-white dark:bg-[#63d857] dark:text-[#06100b]"
                    : "text-[#8b8f8c] hover:bg-[#eef0e9] hover:text-[#173f2d]"
                }`}
              >
                <LayoutGrid size={18} />
              </button>
              <button
                type="button"
                onClick={() => setGridDensity("cols-5")}
                aria-label="5-column grid view"
                title="5-column grid view"
                className={`rounded-md p-1.5 transition-colors ${
                  gridDensity === "cols-5"
                    ? "bg-[#173f2d] text-white dark:bg-[#63d857] dark:text-[#06100b]"
                    : "text-[#8b8f8c] hover:bg-[#eef0e9] hover:text-[#173f2d]"
                }`}
              >
                <Grid3X3 size={18} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                if (selectedCategoryId !== "all") {
                  setSelectedCategoryId("all");
                  applyFilter(query, "all");
                } else {
                  setIsSearchOpen((open) => !open);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:border-primary hover:text-primary"
            >
              <SlidersHorizontal size={18} />
              {selectedCategoryId === "all"
                ? "All Categories"
                : "Reset Category Filter"}
            </button>
          </div>
        </div>
      </section>

      <Divider />

      <section className="relative mx-auto max-w-[1400px] px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setIsSearchOpen(false);
            applyFilter(query, selectedCategoryId);
          }}
          className="relative z-20 mx-auto max-w-2xl"
        >
          <div className="flex h-[54px] overflow-hidden rounded-full bg-[#eef0e9] ring-1 ring-transparent dark:bg-[#14241d] dark:ring-[#315341]">
            <input
              value={query}
              onChange={(event) => {
                const next = event.target.value;
                setQuery(next);
                setPage(1);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              className="min-w-0 flex-1 bg-transparent px-5 text-sm text-[#13231c] outline-none dark:text-[#eef7ef]"
              type="search"
              placeholder="Search trees, categories..."
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  applyFilter("", selectedCategoryId);
                }}
                className="grid w-12 place-items-center text-[#13231c] dark:text-[#eef7ef]"
                aria-label="Clear search"
              >
                <X size={22} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsSearchOpen((current) => !current)}
              className="m-1 grid size-[46px] place-items-center rounded-full bg-[#173f2d] text-white dark:bg-[#63d857] dark:text-[#06100b]"
              aria-label="Toggle category search"
            >
              <Search size={24} />
            </button>
          </div>

          {isSearchOpen && filteredCategories.length > 0 && (
            <div className="absolute left-6 right-6 top-[54px] max-h-[420px] overflow-y-auto rounded-b-lg border border-[#d9ddd5] bg-white text-[#13231c] shadow-lg dark:border-[#315341] dark:bg-[#14241d] dark:text-[#eef7ef]">
              <div className="flex items-center justify-between border-b border-[#d9ddd5] px-4 py-3 dark:border-[#315341]">
                <h2 className="font-bold">CATEGORIES</h2>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  Close
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId("all");
                  setIsSearchOpen(false);
                  applyFilter(query, "all");
                }}
                className={`flex w-full items-center justify-between px-4 py-3 text-left text-base hover:bg-[#f0f0ee] dark:hover:bg-[#1e3a2c] ${
                  selectedCategoryId === "all" ? "font-bold text-primary" : ""
                }`}
              >
                <span>All Categories</span>
                <span className="text-[#8b8f8c] dark:text-[#b9c8bd]">→</span>
              </button>
              {filteredCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(category.id);
                    setIsSearchOpen(false);
                    applyFilter(query, category.id);
                  }}
                  className={`flex w-full items-center justify-between px-4 py-3 text-left text-base hover:bg-[#f0f0ee] dark:hover:bg-[#1e3a2c] ${
                    selectedCategoryId === category.id
                      ? "font-bold text-primary"
                      : ""
                  }`}
                >
                  <span>{category.name}</span>
                  <span className="text-[#8b8f8c] dark:text-[#b9c8bd]">→</span>
                </button>
              ))}
            </div>
          )}
        </form>
      </section>

      <section className="mx-auto mt-16 max-w-[1400px] px-4">
        {cartNotice && (
          <p className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-center text-sm font-medium text-destructive">
            {cartNotice}
          </p>
        )}

        {isLoading || isFetching ? (
          <div className={GRID_CLASSES[gridDensity]}>
            {Array.from({ length: gridDensity === "cols-5" ? 10 : 6 }).map(
              (_, idx) => (
                <div
                  key={`prod-skel-${idx}`}
                  className="flex min-h-[470px] flex-col rounded-lg border border-border bg-card p-4"
                >
                  <Skeleton className="aspect-square w-full rounded-lg" />
                  <Skeleton className="mx-auto mt-4 h-5 w-3/4" />
                  <Skeleton className="mx-auto mt-auto h-5 w-1/3" />
                  <div className="mt-4 grid gap-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              ),
            )}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#d9ddd5] p-12 text-center text-sm text-[#6b6f68]">
            No products found matching your selection.
          </div>
        ) : (
          <>
            <div className={GRID_CLASSES[gridDensity]}>
              {products.map((product) => {
                const totalStock = product.sizes.reduce(
                  (sum, s) => sum + s.quantity,
                  0,
                );
                const soldOut = product.sizes.length > 0 && totalStock === 0;
                const isWishlisted = wishlistItems.some(
                  (w) => w.productId === product.id,
                );

                return (
                  <article
                    key={product.id}
                    className="group flex min-h-[500px] flex-col rounded-lg border border-[#e2e5df] bg-white p-4 text-center shadow-sm transition-shadow hover:shadow-md"
                  >
                    <Link
                      to={`/products/${product.id}`}
                      className="relative overflow-hidden rounded-lg bg-[#eef0e9]"
                    >
                      {product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="aspect-square w-full object-cover"
                        />
                      ) : (
                        <div className="grid aspect-square w-full place-items-center text-[#6b6f68]">
                          <Package className="size-10" />
                        </div>
                      )}
                      {soldOut && (
                        <span className="absolute left-0 top-3 bg-white px-3 py-1 text-xs font-bold text-[#13231c]">
                          SOLD OUT
                        </span>
                      )}
                      <div className="absolute right-3 top-3 hidden overflow-hidden rounded-lg bg-white text-[#13231c] shadow-md group-hover:block">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            navigate(`/products/${product.id}`);
                          }}
                          aria-label={`Inspect ${product.name}`}
                          className="grid size-11 place-items-center border-b border-[#e2e5df] hover:bg-[#eef0e9]"
                        >
                          <Search size={20} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleToggleWishlist(e, product)}
                          aria-label={
                            isWishlisted
                              ? `Remove ${product.name} from wishlist`
                              : `Save ${product.name} to wishlist`
                          }
                          className="grid size-11 place-items-center hover:bg-[#eef0e9]"
                        >
                          <Heart
                            size={20}
                            className={
                              isWishlisted ? "fill-red-500 text-red-500" : ""
                            }
                          />
                        </button>
                      </div>
                    </Link>
                    <Link
                      to={`/products/${product.id}`}
                      className="mt-3 min-h-[58px] text-xl font-semibold leading-tight text-[#303030]"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-auto pt-5 font-bold text-[#173f2d]">
                      ৳{getStorefrontProductPrice(product).toLocaleString()}
                    </p>
                    <div className="mt-4 grid gap-2">
                      <button
                        type="button"
                        disabled={soldOut || isMutating}
                        onClick={() => void handleCartAction(product, false)}
                        className="w-full bg-[#173f2d] px-4 py-3 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#63d857] dark:text-[#06100b]"
                      >
                        {soldOut ? "Out of Stock" : "Add to Basket"}
                      </button>
                      <button
                        type="button"
                        disabled={soldOut || isMutating}
                        onClick={() => void handleCartAction(product, true)}
                        className="w-full border border-[#173f2d] px-4 py-3 text-xs font-bold text-[#173f2d] transition-colors hover:bg-[#173f2d] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#63d857] dark:text-[#63d857]"
                      >
                        Buy Now
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-10">
              <PaginationBar
                page={meta.page}
                totalPages={meta.totalPage}
                totalItems={meta.total}
                isFetching={isFetching}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default Product;
