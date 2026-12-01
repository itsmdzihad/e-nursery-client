import { ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

const Cart = () => {
  return (
    <main className="bg-white text-[#13231c]">
      <section className="mx-auto max-w-[1400px] px-4 py-16">
        <h1 className="text-4xl font-bold">My Cart</h1>
        <p className="mt-3 max-w-2xl text-[#6b6f68]">
          Review your selected nursery items, update quantities, and proceed to
          checkout.
        </p>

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
      </section>
    </main>
  );
};

export default Cart;
