import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalItems: number;
  isFetching?: boolean;
  onPageChange: (page: number) => void;
}

const getVisiblePages = (current: number, total: number): Array<number | "..."> => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: Array<number | "..."> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
};

/** Consistent backend-driven numbered pagination bar shared across storefront and dashboards. */
export const PaginationBar: React.FC<PaginationBarProps> = ({
  page,
  totalPages,
  totalItems,
  isFetching = false,
  onPageChange,
}) => {
  if (totalPages <= 1 && totalItems === 0) return null;

  const safeTotalPages = Math.max(totalPages, 1);
  const pages = getVisiblePages(page, safeTotalPages);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Page <strong className="text-foreground">{page}</strong> of{" "}
        <strong className="text-foreground">{safeTotalPages}</strong> ·{" "}
        {totalItems} total
      </p>

      {safeTotalPages > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1 || isFetching}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </Button>

          {pages.map((entry, idx) =>
            entry === "..." ? (
              <span
                key={`dots-${idx}`}
                className="px-1.5 text-xs text-muted-foreground"
              >
                ...
              </span>
            ) : (
              <Button
                key={entry}
                type="button"
                size="sm"
                variant={entry === page ? "default" : "outline"}
                disabled={isFetching}
                onClick={() => onPageChange(entry)}
                className="h-8 min-w-8 px-2.5 text-xs"
              >
                {entry}
              </Button>
            ),
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= safeTotalPages || isFetching}
            onClick={() => onPageChange(Math.min(safeTotalPages, page + 1))}
            className="h-8 gap-1 px-2.5 text-xs"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
};
