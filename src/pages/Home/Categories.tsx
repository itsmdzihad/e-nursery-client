import { Button } from "@/components/ui/button";
import { useGetCategoriesQuery } from "@/store/features/catalog/categoryApi";
import { Link } from "react-router-dom";
import CategoriesCard from "../Shared/CategoriesCard";
import PageTitle from "../Shared/PageTitle";

const Categories = () => {
  const { data: categories = [], isLoading } = useGetCategoriesQuery();
  const visibleCategories = categories.slice(0, 9);

  return (
    <div className="space-y-6">
      <div>
        <PageTitle sideName="Top" mainName="Categories" />
      </div>

      {isLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Loading categories...
        </p>
      ) : visibleCategories.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No categories available yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {visibleCategories.map((info) => (
            <CategoriesCard
              key={info.id}
              title={info.name}
              productCount={info._count?.products ?? 0}
            />
          ))}
        </div>
      )}

      <div className="text-center">
        <Button asChild className="w-[200px] bg-[var(--bGreen)]">
          <Link to="/products">See More</Link>
        </Button>
      </div>
    </div>
  );
};

export default Categories;
