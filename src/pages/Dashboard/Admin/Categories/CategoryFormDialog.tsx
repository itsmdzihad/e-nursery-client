import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAdminCatalog } from "@/context/adminCatalogStore";
import { slugifyCategoryName } from "@/lib/utils";
import { AdminCategory, CategoryFormValues } from "@/types/dashboard";

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCategory?: AdminCategory | null;
  defaultParentId?: string | null;
}

const ROOT_VALUE = "__root__";

const emptyForm: CategoryFormValues = {
  name: "",
  slug: "",
  description: "",
  image: "",
  parentId: null,
  isActive: true,
};

export const CategoryFormDialog: React.FC<CategoryFormDialogProps> = ({
  open,
  onOpenChange,
  editingCategory,
  defaultParentId = null,
}) => {
  const {
    getValidParentOptions,
    checkSlugAvailable,
    createCategory,
    updateCategory,
  } = useAdminCatalog();

  const [form, setForm] = useState<CategoryFormValues>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    if (editingCategory) {
      setForm({
        name: editingCategory.name,
        slug: editingCategory.slug,
        description: editingCategory.description,
        image: editingCategory.image,
        parentId: editingCategory.parentId,
        isActive: editingCategory.isActive,
      });
      setSlugTouched(true);
    } else {
      setForm({
        ...emptyForm,
        parentId: defaultParentId ?? null,
      });
      setSlugTouched(false);
    }
    setError(null);
  }, [open, editingCategory, defaultParentId]);

  const parentOptions = getValidParentOptions(editingCategory?.id);
  const normalizedSlug = slugifyCategoryName(form.slug || form.name);
  const isSlugFree = normalizedSlug
    ? checkSlugAvailable(normalizedSlug, editingCategory?.id)
    : false;

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      slug: slugTouched ? prev.slug : slugifyCategoryName(name),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Category name is required.");
      return;
    }
    if (!normalizedSlug) {
      setError("A valid URL slug is required.");
      return;
    }
    if (!isSlugFree) {
      setError(`Slug "${normalizedSlug}" is already taken by another category.`);
      return;
    }

    const payload: CategoryFormValues = {
      ...form,
      slug: normalizedSlug,
    };

    if (editingCategory) {
      updateCategory(editingCategory.id, payload);
    } else {
      createCategory(payload);
    }
    onOpenChange(false);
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
              ? "Update category metadata, parent placement, and visibility."
              : "Add a root or nested nursery category matching the catalog structure."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Category Name *</Label>
              <Input
                id="cat-name"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Japanese Maples"
                className="h-10 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="cat-slug">Slug *</Label>
                {normalizedSlug && (
                  <Badge
                    variant={isSlugFree ? "success" : "warning"}
                    className="px-2 py-0 text-[10px]"
                  >
                    {isSlugFree ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        Available
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3 w-3" />
                        In use
                      </>
                    )}
                  </Badge>
                )}
              </div>
              <Input
                id="cat-slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({
                    ...prev,
                    slug: slugifyCategoryName(e.target.value),
                  }));
                }}
                placeholder="japanese-maples"
                className="h-10 font-mono text-sm placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Parent Category</Label>
            <Select
              value={form.parentId ?? ROOT_VALUE}
              onValueChange={(val) =>
                setForm((prev) => ({
                  ...prev,
                  parentId: val === ROOT_VALUE ? null : val,
                }))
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
              value={form.image}
              onChange={(nextValue) =>
                setForm((prev) => ({ ...prev, image: nextValue }))
              }
              label="Upload category image from PC"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cat-description">Description</Label>
            <Textarea
              id="cat-description"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Short botanical summary shown on category pages..."
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">
                Active in Storefront
              </p>
              <p className="text-xs text-muted-foreground">
                Controls whether this category appears in customer navigation.
              </p>
            </div>
            <Switch
              checked={form.isActive}
              onCheckedChange={(checked) =>
                setForm((prev) => ({ ...prev, isActive: checked }))
              }
              className="border border-border data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted"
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
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingCategory ? "Save Changes" : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
