import React, { useEffect, useState } from "react";
import { Layers, Plus, Trash2 } from "lucide-react";
import {
  MultiImageUpload,
  SingleImageUpload,
} from "@/components/dashboard/ImageUploadField";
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
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useAdminCatalog } from "@/context/adminCatalogStore";
import {
  AdminProduct,
  AdminProductSize,
  ProductFormValues,
} from "@/types/dashboard";

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct?: AdminProduct | null;
}

const UNASSIGNED_CAT = "__none__";

const makeDraftSize = (): AdminProductSize => ({
  id: `draft-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
  name: "",
  images: [],
  quantity: 10,
  price: 0,
});

const emptyProductForm = (): ProductFormValues => ({
  name: "",
  description: "",
  images: [],
  price: 0,
  categoryId: null,
  sizes: [makeDraftSize()],
});

export const ProductFormDialog: React.FC<ProductFormDialogProps> = ({
  open,
  onOpenChange,
  editingProduct,
}) => {
  const { categories, getCategoryPath, createProduct, updateProduct } =
    useAdminCatalog();
  const [form, setForm] = useState<ProductFormValues>(emptyProductForm);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    if (editingProduct) {
      setForm({
        name: editingProduct.name,
        description: editingProduct.description,
        images: [...editingProduct.images],
        price: editingProduct.price,
        categoryId: editingProduct.categoryId,
        sizes:
          editingProduct.sizes.length > 0
            ? editingProduct.sizes.map((s) => ({
                ...s,
                images: [...s.images],
              }))
            : [makeDraftSize()],
      });
    } else {
      setForm(emptyProductForm());
    }
    setError(null);
  }, [open, editingProduct]);

  const updateSizeField = <K extends keyof AdminProductSize>(
    index: number,
    field: K,
    value: AdminProductSize[K],
  ) => {
    setForm((prev) => {
      const nextSizes = [...prev.sizes];
      nextSizes[index] = { ...nextSizes[index], [field]: value };
      return { ...prev, sizes: nextSizes };
    });
  };

  const addSizeRow = () => {
    setForm((prev) => ({
      ...prev,
      sizes: [
        ...prev.sizes,
        {
          ...makeDraftSize(),
          price: prev.price || 0,
        },
      ],
    }));
  };

  const removeSizeRow = (index: number) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }
    if (Number(form.price) <= 0) {
      setError("Base price must be greater than 0.");
      return;
    }
    const validSizes = form.sizes.filter((s) => s.name.trim().length > 0);
    if (validSizes.length === 0) {
      setError("Add at least one size variant with a label (e.g. 2-3 ft).");
      return;
    }

    const payload: ProductFormValues = {
      ...form,
      price: Number(form.price),
      images: form.images.map((u) => u.trim()).filter(Boolean),
      sizes: validSizes.map((s) => ({
        ...s,
        name: s.name.trim(),
        price: Number(s.price) || Number(form.price),
        quantity: Math.max(0, Number(s.quantity) || 0),
        images: s.images.map((u) => u.trim()).filter(Boolean),
      })),
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
    } else {
      createProduct(payload);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingProduct ? "Edit Product" : "Create New Product"}
          </DialogTitle>
          <DialogDescription>
            Configure product details, upload gallery photos from your PC, link
            a category, and manage size variants.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="prod-name">Product Name *</Label>
              <Input
                id="prod-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g. Acer Drummondii Tree"
                className="h-10 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.categoryId ?? UNASSIGNED_CAT}
                onValueChange={(val) =>
                  setForm((prev) => ({
                    ...prev,
                    categoryId: val === UNASSIGNED_CAT ? null : val,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UNASSIGNED_CAT}>Uncategorized</SelectItem>
                  {categories.map((cat) => {
                    const label = getCategoryPath(cat.id)
                      .map((item) => item.name)
                      .join(" / ");
                    return (
                      <SelectItem key={cat.id} value={cat.id}>
                        {label}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-price">Base Price (৳) *</Label>
              <Input
                id="prod-price"
                type="number"
                min={0}
                value={form.price || ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    price: Number(e.target.value),
                  }))
                }
                placeholder="9500"
                className="h-10 text-sm placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="prod-desc">Description</Label>
            <Textarea
              id="prod-desc"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Foliage notes, sunlight preference, and climate suitability..."
            />
          </div>

          <Separator />

          <div className="space-y-2.5">
            <div>
              <h4 className="text-sm font-semibold">Product Gallery Images</h4>
              <p className="text-xs text-muted-foreground">
                Upload one or more photos directly from your PC (or add by URL).
              </p>
            </div>
            <MultiImageUpload
              values={form.images}
              onChange={(nextImages) =>
                setForm((prev) => ({ ...prev, images: nextImages }))
              }
            />
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                <div>
                  <h4 className="text-sm font-semibold">
                    Size &amp; Stock Variants ({form.sizes.length})
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Define height/pack sizes, per-size pricing, stock quantity,
                    and optional variant photo.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSizeRow}
                className="gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Size
              </Button>
            </div>

            <div className="space-y-3">
              {form.sizes.map((size, index) => (
                <div
                  key={size.id}
                  className="space-y-3 rounded-xl border border-border bg-secondary/35 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">Variant #{index + 1}</Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSizeRow(index)}
                      disabled={form.sizes.length <= 1}
                      className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                      Remove Size
                    </Button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Size Name *</Label>
                      <Input
                        value={size.name}
                        onChange={(e) =>
                          updateSizeField(index, "name", e.target.value)
                        }
                        placeholder="e.g. 2-3 ft"
                        className="h-9 text-sm placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Size Price (৳)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={size.price || ""}
                        onChange={(e) =>
                          updateSizeField(
                            index,
                            "price",
                            Number(e.target.value),
                          )
                        }
                        placeholder="8000"
                        className="h-9 text-sm placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Stock Quantity</Label>
                      <Input
                        type="number"
                        min={0}
                        value={size.quantity}
                        onChange={(e) =>
                          updateSizeField(
                            index,
                            "quantity",
                            Number(e.target.value),
                          )
                        }
                        placeholder="10"
                        className="h-9 text-sm placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Variant Image</Label>
                    <SingleImageUpload
                      compact
                      value={size.images[0] ?? ""}
                      onChange={(nextUrl) =>
                        updateSizeField(
                          index,
                          "images",
                          nextUrl ? [nextUrl] : [],
                        )
                      }
                      label="Upload variant image from PC"
                    />
                  </div>
                </div>
              ))}
            </div>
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
              {editingProduct ? "Save Product" : "Create Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
