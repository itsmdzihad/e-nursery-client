import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-border bg-secondary text-secondary-foreground",
        outline:
          "border-border bg-transparent text-foreground",
        success:
          "border-[#49d33f]/40 bg-[#49d33f]/15 text-[#173f2d] dark:border-[#63d857]/40 dark:bg-[#63d857]/15 dark:text-[#63d857]",
        warning:
          "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        destructive:
          "border-destructive/30 bg-destructive/15 text-destructive dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge };
