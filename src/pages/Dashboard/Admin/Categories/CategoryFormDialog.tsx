import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { SingleImageUpload } from "@/components/dashboard/ImageUploadField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { slugifyCategoryName } from "@/lib/utils";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  ApiCategory,
  useCheckSlugAvailabilityQuery,
  useCreateCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
} from "@/store/features/catalog/categoryApi";

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCategory?: ApiCategory | null;
  defaultParentId?: string | null;
}

const ROOT_VALUE = "__root__";

const getDescendantIds = (categories: ApiCategory[], rootId: string) => {
  const visited = new Set<string>();
  const stack = [rootId];
  while (stack.length > 0) {
    const curr = stack.pop()!;
    for (const cat of categories) {
      if (cat.parentId === curr && !visited.has(cat.id)) {
        visited.add(cat.id);
        stack.push(cat.id);
      }
    }
  }
  return visited;
};

export const CategoryFormDialog: React.FC<CategoryFormDialogProps> = ({
  open,
  onOpenChange,
  editingCategory,
  defaultParentId = null,
}) => {
  const { data: categories = [] } = useGetCategoriesQuery();
  const [createCategory, { isLoading: isCreating }] =
    useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] =
    useUpdateCategoryMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    if (editingCategory) {
      setName(editingCategory.name);
      setDescription(editingCategory.description ?? "");
      setParentId(editingCategory.parentId ?? null);
      setImagePreview(editingCategory.image ?? "");
      setImageFile(null);
    } else {
      setName("");
      setDescription("");
      setParentId(defaultParentId ?? null);
      setImagePreview("");
      setImageFile(null);
    }
    setError(null);
  }, [open, editingCategory, defaultParentId]);

  const slug = slugifyCategoryName(name);
  const shouldCheckSlug =
    open &&
    Boolean(slug) &&
    slug !== editingCategory?.slug;

  const { data: slugStatus, isFetching: checkingSlug } =
    useCheckSlugAvailabilityQuery(slug, { skip: !shouldCheckSlug });

  const parentOptions = useMemo(() => {
    if (!editingCategory) return categories;
    const blocked = getDescendantIds(categories, editingCategory.id);
    blocked.add(editingCategory.id);
    return categories.filter((c) => !blocked.has(c.id));
  }, [categories, editingCategory]);

  const isBusy = isCreating || isUpdating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory({
          categoryId: editingCategory.id,
          name,
          description,
          parentId,
          imageFile,
        }).unwrap();
      } else {
        await createCategory({
          name,
          description,
          parentId,
          imageFile,
        }).unwrap();
      }
      onOpenChange(false);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, "Failed to save category. Please retry."),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingCategory ? "Edit Category" : "Create New Category"}
          </DialogTitle>
          <DialogDescription>
            {editingCategory
              ? "Update category details, cover image, or parent category."
              : "Create a root or nested category directly in the nursery database."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="cat-name">Category Name *</Label>
              {slug && (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    /{slug}
                  </span>
                  {shouldCheckSlug && !checkingSlug && slugStatus && (
                    <Badge
                      variant={slugStatus.available ? "success" : "warning"}
                      className="px-2 py-0 text-[10px]"
                    >
                      {slugStatus.available ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          Available
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3" />
                          Taken
                        </>
                      )}
                    </Badge>
                  )}
                </div>
              )}
            </div>
            <Input
              id="cat-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ornamental Trees"
              className="h-10 text-sm placeholder:text-muted-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label>Parent Category</Label>
            <Select
              value={parentId ?? ROOT_VALUE}
              onValueChange={(val) =>
                setParentId(val === ROOT_VALUE ? null : val)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select parent category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ROOT_VALUE}>
                  Root Category (Top Level)
                </SelectItem>
                {parentOptions.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name} (/{cat.slug})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Category Cover Image</Label>
            <SingleImageUpload
              value={imagePreview}
              onChange={(nextPreview, file) => {
                setImagePreview(nextPreview);
                setImageFile(file ?? null);
              }}
              label="Upload category image from PC"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cat-description">Description</Label>
            <Textarea
              id="cat-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short botanical summary shown on category pages..."
              rows={3}
            />
          </div>

          {error && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {error}
            </p>
          )}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isBusy}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isBusy} className="gap-2">
              {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingCategory ? "Save Changes" : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
