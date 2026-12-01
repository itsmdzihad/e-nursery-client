import { ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

const MiniShopCart = () => {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-lg border border-border p-4 text-sm text-muted-foreground">
      <ShoppingBag className="size-5 shrink-0 text-primary" />
      <div>
        <p className="font-medium text-foreground">Your basket is ready</p>
        <Link
          to="/products"
          className="text-xs font-semibold text-primary hover:underline"
        >
          Browse trees &amp; shrubs
        </Link>
      </div>
    </div>
  );
};

export default MiniShopCart;
