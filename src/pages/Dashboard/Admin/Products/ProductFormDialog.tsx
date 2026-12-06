import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Layers,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  MultiFileUpload,
  UploadImageSlot,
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
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import { useGetCategoriesQuery } from "@/store/features/catalog/categoryApi";
import {
  ApiProduct,
  UpdateProductImageInput,
  UpdateProductSizeInput,
  useCreateProductMutation,
  useUpdateProductMutation,
} from "@/store/features/catalog/productApi";

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct?: ApiProduct | null;
}

interface SizeDraft {
  id: string;
  isExisting: boolean;
  isDirty: boolean;
  name: string;
  quantity: number;
  price: number;
  slots: UploadImageSlot[];
}

const makeNewSizeDraft = (defaultPrice = 0): SizeDraft => ({
  id: `size_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
  isExisting: false,
  isDirty: true,
  name: "",
  quantity: 10,
  price: defaultPrice,
  slots: [],
});

export const ProductFormDialog: React.FC<ProductFormDialogProps> = ({
  open,
  onOpenChange,
  editingProduct,
}) => {
  const { data: categories = [] } = useGetCategoriesQuery();
  const [createProduct, { isLoading: isCreating }] =
    useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] =
    useUpdateProductMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [commonSlots, setCommonSlots] = useState<UploadImageSlot[]>([]);
  const [sizes, setSizes] = useState<SizeDraft[]>([makeNewSizeDraft()]);
  const [expandedSizeIds, setExpandedSizeIds] = useState<
    Record<string, boolean>
  >({});
  const [deletedSizeIds, setDeletedSizeIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const autoBasePrice = useMemo(() => {
    const validPrices = sizes
      .map((s) => Number(s.price))
      .filter((p) => Number.isFinite(p) && p > 0);
    return validPrices.length > 0 ? Math.min(...validPrices) : 0;
  }, [sizes]);

  useEffect(() => {
    if (!open) return;

    if (editingProduct) {
      setName(editingProduct.name);
      setDescription(editingProduct.description ?? "");
      setCategoryId(editingProduct.categoryId ?? "");
      setCommonSlots(
        editingProduct.images.slice(0, 3).map((url, idx) => ({
          key: `existing-common-${idx}`,
          previewUrl: url,
          previousUrl: url,
        })),
      );
      const nextSizes: SizeDraft[] =
        editingProduct.sizes.length > 0
          ? editingProduct.sizes.map((s) => ({
              id: s.id,
              isExisting: true,
              isDirty: false,
              name: s.name,
              quantity: Number(s.quantity) || 0,
              price: Number(s.price) || 0,
              slots: s.images.slice(0, 3).map((url, idx) => ({
                key: `existing-size-${s.id}-${idx}`,
                previewUrl: url,
                previousUrl: url,
              })),
            }))
          : [makeNewSizeDraft(Number(editingProduct.price) || 0)];
      setSizes(nextSizes);
      setExpandedSizeIds(nextSizes[0] ? { [nextSizes[0].id]: true } : {});
      setDeletedSizeIds([]);
    } else {
      const initialSize = makeNewSizeDraft();
      setName("");
      setDescription("");
      setCategoryId(categories[0]?.id ?? "");
      setCommonSlots([]);
      setSizes([initialSize]);
      setExpandedSizeIds({ [initialSize.id]: true });
      setDeletedSizeIds([]);
    }
    setError(null);
  }, [open, editingProduct, categories]);

  const updateSizeField = <K extends keyof SizeDraft>(
    index: number,
    field: K,
    value: SizeDraft[K],
  ) => {
    setSizes((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value, isDirty: true };
      return next;
    });
  };

  const toggleSizeExpanded = (sizeId: string) => {
    setExpandedSizeIds((prev) => ({
      ...prev,
      [sizeId]: !prev[sizeId],
    }));
  };

  const addSizeRow = () => {
    const nextSize = makeNewSizeDraft(0);
    setSizes((prev) => [...prev, nextSize]);
    // Auto-collapse previous size boxes and focus the newly added box.
    setExpandedSizeIds({ [nextSize.id]: true });
  };

  const removeSizeRow = (index: number) => {
    const target = sizes[index];
    if (target.isExisting) {
      setDeletedSizeIds((prev) => [...prev, target.id]);
    }
    const remaining = sizes.filter((_, i) => i !== index);
    setSizes(remaining);
    setExpandedSizeIds((prev) => {
      const next = { ...prev };
      delete next[target.id];
      const anyStillOpen = remaining.some((s) => Boolean(next[s.id]));
      if (!anyStillOpen && remaining.length > 0) {
        const fallback = remaining[Math.max(0, index - 1)];
        next[fallback.id] = true;
      }
      return next;
    });
  };

  const isBusy = isCreating || isUpdating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }
    if (!categoryId) {
      setError("Please select a category for this product.");
      return;
    }

    const validSizes = sizes.filter((s) => s.name.trim().length > 0);
    if (validSizes.length === 0) {
      if (sizes[0]) {
        setExpandedSizeIds({ [sizes[0].id]: true });
      }
      setError("Add at least one size variant (e.g. 2-3 ft).");
      return;
    }

    const invalidPriceSize = validSizes.find(
      (s) => !Number.isFinite(Number(s.price)) || Number(s.price) <= 0,
    );
    if (invalidPriceSize) {
      setExpandedSizeIds({ [invalidPriceSize.id]: true });
      setError(
        `Enter a valid price greater than 0 for size "${invalidPriceSize.name.trim()}".`,
      );
      return;
    }

    const lowestSizePrice = Math.min(...validSizes.map((s) => Number(s.price)));

    try {
      if (!editingProduct) {
        const commonFiles = commonSlots
          .map((s) => s.file)
          .filter((f): f is File => Boolean(f));

        if (commonFiles.length === 0) {
          setError("Upload at least 1 common product image from your PC.");
          return;
        }

        await createProduct({
          name,
          description,
          price: lowestSizePrice,
          categoryId,
          images: commonFiles,
          sizes: validSizes.map((s) => ({
            clientId: s.id,
            name: s.name,
            quantity: Number(s.quantity),
            price: Number(s.price),
            files: s.slots
              .map((slot) => slot.file)
              .filter((f): f is File => Boolean(f)),
          })),
        }).unwrap();
      } else {
        const replacedImages: UpdateProductImageInput[] = commonSlots
          .map((slot, idx) =>
            slot.file && slot.previousUrl
              ? {
                  id: `images_${idx}`,
                  previous: slot.previousUrl,
                  file: slot.file,
                }
              : null,
          )
          .filter((item): item is UpdateProductImageInput => Boolean(item));

        const sizeActions: UpdateProductSizeInput[] = [
          ...deletedSizeIds.map(
            (id): UpdateProductSizeInput => ({
              action: "delete",
              id,
            }),
          ),
          ...validSizes
            .filter((s) => !s.isExisting)
            .map(
              (s): UpdateProductSizeInput => ({
                action: "add",
                id: s.id,
                name: s.name,
                quantity: Number(s.quantity),
                price: Number(s.price),
                files: s.slots
                  .map((slot) => slot.file)
                  .filter((f): f is File => Boolean(f)),
              }),
            ),
          ...validSizes
            .filter((s) => s.isExisting && s.isDirty)
            .map(
              (s): UpdateProductSizeInput => ({
                action: "update",
                id: s.id,
                name: s.name,
                quantity: Number(s.quantity),
                price: Number(s.price),
                files: s.slots
                  .map((slot) => slot.file)
                  .filter((f): f is File => Boolean(f)),
              }),
            ),
        ];

        await updateProduct({
          productId: editingProduct.id,
          name,
          description,
          price: lowestSizePrice,
          categoryId,
          images: replacedImages.length > 0 ? replacedImages : undefined,
          sizes: sizeActions.length > 0 ? sizeActions : undefined,
        }).unwrap();
      }

      onOpenChange(false);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, "Failed to save product. Please retry."),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingProduct ? "Edit Product" : "Create New Product"}
          </DialogTitle>
          <DialogDescription>
            Upload nursery images from your PC (up to 3 common images and up to
            3 per size), choose a category, and configure stock variants.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="prod-name">Product Name *</Label>
              <Input
                id="prod-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Acer Drummondii Tree"
                className="h-10 text-sm placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name} (/{cat.slug})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Base Price (Auto · Lowest Size)</Label>
              <div className="flex h-10 items-center justify-between rounded-md border border-border bg-muted/40 px-3 text-sm">
                <span className="font-semibold text-primary">
                  {autoBasePrice > 0
                    ? `৳${autoBasePrice.toLocaleString()}`
                    : "Derived from size prices"}
                </span>
                <Badge variant="outline" className="text-[10px]">
                  Auto
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Automatically chosen from the lowest price across added sizes.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="prod-desc">Description *</Label>
            <Textarea
              id="prod-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Foliage notes, sunlight preference, and climate suitability..."
            />
          </div>

          <Separator />

          <div className="space-y-2.5">
            <div>
              <h4 className="text-sm font-semibold">
                Product Gallery Images (Max 3)
              </h4>
              <p className="text-xs text-muted-foreground">
                {editingProduct
                  ? "Click the refresh icon on an existing photo to replace it from your PC."
                  : "Upload up to 3 common product images from your computer."}
              </p>
            </div>

            <MultiFileUpload
              slots={commonSlots}
              maxFiles={3}
              onAddFiles={(newSlots) =>
                setCommonSlots((prev) => [...prev, ...newSlots].slice(0, 3))
              }
              onReplaceSlot={
                editingProduct
                  ? (idx, file, previewUrl) =>
                      setCommonSlots((prev) =>
                        prev.map((slot, i) =>
                          i === idx ? { ...slot, file, previewUrl } : slot,
                        ),
                      )
                  : undefined
              }
              onRemoveSlot={(idx) =>
                setCommonSlots((prev) => prev.filter((_, i) => i !== idx))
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
                    Size &amp; Stock Variants ({sizes.length})
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Define height/pack sizes, per-size pricing, stock, and up to
                    3 variant photos.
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
              {sizes.map((size, index) => {
                const isExpanded = Boolean(expandedSizeIds[size.id]);
                const summaryName = size.name.trim() || "Unnamed size";
                const summaryPrice = Number(size.price) || 0;

                return (
                  <div
                    key={size.id}
                    className="rounded-xl border border-border bg-secondary/35 p-3.5 transition-colors hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSizeExpanded(size.id)}
                        aria-expanded={isExpanded}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-primary" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <Badge variant="secondary" className="shrink-0">
                          {size.isExisting ? "Existing" : "New"} Variant #
                          {index + 1}
                        </Badge>
                        {!isExpanded && (
                          <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground">
                            <span
                              className={
                                size.name.trim()
                                  ? "truncate font-medium text-foreground"
                                  : "italic"
                              }
                            >
                              {summaryName}
                            </span>
                            <span>• ৳{summaryPrice.toLocaleString()}</span>
                            <span>• Stock: {size.quantity}</span>
                            {size.slots.length > 0 && (
                              <span>• {size.slots.length} photo(s)</span>
                            )}
                          </div>
                        )}
                      </button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSizeRow(index)}
                        disabled={sizes.length <= 1}
                        className="h-7 shrink-0 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        Remove Size
                      </Button>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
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
                            <Label className="text-xs">Size Price (৳) *</Label>
                            <Input
                              type="number"
                              min={1}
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
                          <Label className="text-xs">
                            Variant Images (Max 3)
                          </Label>
                          <MultiFileUpload
                            slots={size.slots}
                            maxFiles={3}
                            label="Upload variant photos from PC"
                            onAddFiles={(newSlots) =>
                              updateSizeField(
                                index,
                                "slots",
                                [...size.slots, ...newSlots].slice(0, 3),
                              )
                            }
                            onRemoveSlot={(slotIdx) =>
                              updateSizeField(
                                index,
                                "slots",
                                size.slots.filter((_, i) => i !== slotIdx),
                              )
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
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
              disabled={isBusy}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isBusy} className="gap-2">
              {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingProduct ? "Save Product" : "Create Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
