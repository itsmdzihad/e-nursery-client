import React, { useEffect, useState } from "react";
import { ArrowRightLeft } from "lucide-react";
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
import { useAdminCatalog } from "@/context/adminCatalogStore";
import { AdminCategory } from "@/types/dashboard";

interface MoveCategoryDialogProps {
  category: AdminCategory | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ROOT_VALUE = "__root__";

export const MoveCategoryDialog: React.FC<MoveCategoryDialogProps> = ({
  category,
  open,
  onOpenChange,
}) => {
  const { getValidParentOptions, getCategoryPath, moveCategory } =
    useAdminCatalog();
  const [targetParentId, setTargetParentId] = useState<string | null>(null);

  useEffect(() => {
    if (open && category) {
      setTargetParentId(category.parentId);
    }
  }, [open, category]);

  if (!category) return null;

  const currentPath = getCategoryPath(category.id);
  const validParents = getValidParentOptions(category.id);

  const handleMove = (e: React.FormEvent) => {
    e.preventDefault();
    moveCategory(category.id, targetParentId);
    onOpenChange(false);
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
            Re-assign <span className="font-semibold text-foreground">{category.name}</span>{" "}
            to a different parent or promote it to a top-level root category.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleMove} className="space-y-4">
          <div className="rounded-lg border border-border bg-secondary/40 p-3 text-xs">
            <p className="font-semibold uppercase tracking-wider text-muted-foreground">
              Current Path
            </p>
            <p className="mt-1 font-medium text-foreground">
              {currentPath.map((node) => node.name).join(" / ")}
            </p>
          </div>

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
            <p className="text-xs text-muted-foreground">
              Self and descendant categories are automatically excluded to
              prevent circular hierarchies.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Confirm Move</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
