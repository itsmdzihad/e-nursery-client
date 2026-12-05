import {
  Grid2X2,
  Grid3X3,
  Heart,
  LayoutGrid,
  Loader2,
  Package,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useCart } from "@/hooks/useCart";
import { useGetCategoriesQuery } from "@/store/features/catalog/categoryApi";
import {
  ApiProduct,
  useGetProductsQuery,
} from "@/store/features/catalog/productApi";

const Divider = () => (
  <div className="mx-auto flex max-w-[1380px] items-center gap-4 px-4 py-8">
    <div className="h-px flex-1 bg-[#49d33f]" />
    <BrandLogo variant="mark" className="size-12" />
    <div className="h-px flex-1 bg-[#49d33f]" />
  </div>
);

const Product = () => {
  const navigate = useNavigate();
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: products = [], isLoading } = useGetProductsQuery();
  const { addToCart, isMutating } = useCart();

  const [query, setQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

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

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((category) =>
      category.name.toLowerCase().includes(q),
    );
  }, [categories, query]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (
        selectedCategoryId !== "all" &&
        product.categoryId !== selectedCategoryId
      ) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        (product.category?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, query, selectedCategoryId]);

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
          </div>
          <div className="flex flex-wrap items-center gap-8 font-semibold">
            <span>
              Showing : <strong>{filteredProducts.length}</strong>
            </span>
            <div className="flex gap-3 text-[#b5b8b5]">
              <Grid2X2 />
              <LayoutGrid />
              <Grid3X3 />
            </div>
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className="inline-flex items-center gap-2"
            >
              <SlidersHorizontal size={20} />
              {selectedCategoryId === "all" ? "All Categories" : "Reset Filter"}
            </button>
          </div>
        </div>
      </section>

      <Divider />

      <section className="relative mx-auto max-w-[1400px] px-4">
        <div className="relative z-20 mx-auto max-w-2xl">
          <div className="flex h-[54px] overflow-hidden rounded-full bg-[#eef0e9] ring-1 ring-transparent dark:bg-[#14241d] dark:ring-[#315341]">
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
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
                onClick={() => setQuery("")}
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
              aria-label="Search"
            >
              <Search size={24} />
            </button>
          </div>

          {isSearchOpen && filteredCategories.length > 0 && (
            <div className="absolute left-6 right-6 top-[54px] max-h-[470px] overflow-y-auto rounded-b-lg border border-[#d9ddd5] bg-white text-[#13231c] shadow-lg dark:border-[#315341] dark:bg-[#14241d] dark:text-[#eef7ef]">
              <h2 className="border-b border-[#d9ddd5] px-4 py-3 font-bold">
                CATEGORIES
              </h2>
              {filteredCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(category.id);
                    setIsSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-base hover:bg-[#f0f0ee] dark:hover:bg-[#1e3a2c]"
                >
                  <span>{category.name}</span>
                  <span className="text-[#8b8f8c] dark:text-[#b9c8bd]">→</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-[1400px] px-4">
        {cartNotice && (
          <p className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-center text-sm font-medium text-destructive">
            {cartNotice}
          </p>
        )}
        {isLoading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-[#6b6f68]">
            <Loader2 className="size-5 animate-spin text-[#173f2d]" />
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#d9ddd5] p-12 text-center text-sm text-[#6b6f68]">
            No products found matching your selection.
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-5">
            {filteredProducts.map((product) => {
              const totalStock = product.sizes.reduce(
                (sum, s) => sum + s.quantity,
                0,
              );
              const soldOut = product.sizes.length > 0 && totalStock === 0;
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
                    <div className="absolute right-3 top-3 hidden overflow-hidden rounded-lg bg-white shadow-md group-hover:block">
                      <span className="grid size-12 place-items-center border-b border-[#e2e5df]">
                        <Search size={22} />
                      </span>
                      <span className="grid size-12 place-items-center">
                        <Heart size={22} />
                      </span>
                    </div>
                  </Link>
                  <Link
                    to={`/products/${product.id}`}
                    className="mt-3 min-h-[58px] text-xl font-semibold leading-tight text-[#303030]"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-auto pt-5 font-bold text-[#173f2d]">
                    ৳{product.price.toLocaleString()}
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
        )}
      </section>
    </main>
  );
};

export default Product;
