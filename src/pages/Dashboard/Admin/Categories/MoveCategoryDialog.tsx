import React, { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  ApiCategory,
  useGetCategoriesQuery,
  useMoveCategoryMutation,
} from "@/store/features/catalog/categoryApi";

interface MoveCategoryDialogProps {
  category: ApiCategory | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ROOT_VALUE = "__root__";

export const MoveCategoryDialog: React.FC<MoveCategoryDialogProps> = ({
  category,
  open,
  onOpenChange,
}) => {
  const { data: categories = [] } = useGetCategoriesQuery();
  const [moveCategory, { isLoading }] = useMoveCategoryMutation();

  const [targetParentId, setTargetParentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && category) {
      setTargetParentId(category.parentId ?? null);
      setError(null);
    }
  }, [open, category]);

  const validParents = useMemo(() => {
    if (!category) return categories;
    const blocked = new Set<string>([category.id]);
    const stack = [category.id];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      for (const item of categories) {
        if (item.parentId === curr && !blocked.has(item.id)) {
          blocked.add(item.id);
          stack.push(item.id);
        }
      }
    }
    return categories.filter((c) => !blocked.has(c.id));
  }, [categories, category]);

  if (!category) return null;

  const handleMove = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await moveCategory({
        categoryId: category.id,
        parentId: targetParentId,
      }).unwrap();
      onOpenChange(false);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to move category."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-4 w-4 text-primary" />
            Move Category
          </DialogTitle>
          <DialogDescription>
            Re-assign{" "}
            <span className="font-semibold text-foreground">
              {category.name}
            </span>{" "}
            to a different parent or promote it to a top-level root category.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleMove} className="space-y-4">
          <div className="space-y-2">
            <Label>Destination Parent</Label>
            <Select
              value={targetParentId ?? ROOT_VALUE}
              onValueChange={(val) =>
                setTargetParentId(val === ROOT_VALUE ? null : val)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose destination" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ROOT_VALUE}>
                  Root Level (No Parent)
                </SelectItem>
                {validParents.map((parent) => (
                  <SelectItem key={parent.id} value={parent.id}>
                    {parent.name} (/{parent.slug})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="gap-2">
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm Move
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
