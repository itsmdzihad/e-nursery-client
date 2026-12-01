import React, { useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });

interface SingleImageUploadProps {
  value: string;
  onChange: (nextPreview: string, file?: File | null) => void;
  label?: string;
  compact?: boolean;
}

export const SingleImageUpload: React.FC<SingleImageUploadProps> = ({
  value,
  onChange,
  label = "Upload image from PC",
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const dataUrl = await readFileAsDataUrl(file);
    onChange(dataUrl, file);
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-secondary/30 transition-colors",
          compact ? "p-2.5" : "p-3.5",
          dragging && "border-primary bg-primary/5",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          {value ? (
            <img
              src={value}
              alt="Uploaded preview"
              className={cn(
                "shrink-0 rounded-lg border border-border object-cover",
                compact ? "h-11 w-11" : "h-14 w-14",
              )}
            />
          ) : (
            <div
              className={cn(
                "grid shrink-0 place-items-center rounded-lg border border-border bg-muted text-muted-foreground",
                compact ? "h-11 w-11" : "h-14 w-14",
              )}
            >
              <ImagePlus className="h-4 w-4" />
            </div>
          )}

          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {value ? "Image selected" : label}
            </p>
            <p className="text-[11px] text-muted-foreground">
              PNG, JPG, WEBP from your computer
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="h-8 gap-1.5 text-xs"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            {value ? "Replace" : "Choose File"}
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onChange("", null)}
              title="Remove image"
              className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export interface UploadImageSlot {
  key: string;
  previewUrl: string;
  file?: File;
  previousUrl?: string;
}

interface MultiFileUploadProps {
  slots: UploadImageSlot[];
  onAddFiles: (newSlots: UploadImageSlot[]) => void;
  onReplaceSlot?: (index: number, file: File, previewUrl: string) => void;
  onRemoveSlot: (index: number) => void;
  maxFiles?: number;
  label?: string;
}

export const MultiFileUpload: React.FC<MultiFileUploadProps> = ({
  slots,
  onAddFiles,
  onReplaceSlot,
  onRemoveSlot,
  maxFiles = 3,
  label = "Drop product images here or browse from your PC",
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const replaceIndexRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const remaining = Math.max(0, maxFiles - slots.length);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || remaining === 0) return;
    const picked = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, remaining);

    if (picked.length === 0) return;
    const previews = await Promise.all(picked.map(readFileAsDataUrl));
    const nextSlots: UploadImageSlot[] = picked.map((file, idx) => ({
      key: `file-${Date.now()}-${idx}-${Math.random().toString(16).slice(2, 6)}`,
      previewUrl: previews[idx],
      file,
    }));
    onAddFiles(nextSlots);
  };

  const handleReplace = async (files: FileList | null) => {
    const file = files?.[0];
    const targetIdx = replaceIndexRef.current;
    replaceIndexRef.current = null;
    if (!file || targetIdx === null || !onReplaceSlot) return;
    const previewUrl = await readFileAsDataUrl(file);
    onReplaceSlot(targetIdx, file, previewUrl);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleReplace(e.target.files);
          e.target.value = "";
        }}
      />

      {remaining > 0 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/30 px-4 py-4 text-center transition-colors",
            dragging && "border-primary bg-primary/5",
          )}
        >
          <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary">
            <UploadCloud className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground">
              Up to {maxFiles} images ({remaining} slot
              {remaining === 1 ? "" : "s"} remaining)
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="gap-1.5"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Choose From PC
          </Button>
        </div>
      )}

      {slots.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5">
          {slots.map((slot, index) => (
            <div
              key={slot.key}
              className="group relative overflow-hidden rounded-lg border border-border bg-muted"
            >
              <img
                src={slot.previewUrl}
                alt={`Upload ${index + 1}`}
                className="h-24 w-full object-cover"
              />
              <div className="absolute right-1.5 top-1.5 flex items-center gap-1">
                {onReplaceSlot && (
                  <button
                    type="button"
                    onClick={() => {
                      replaceIndexRef.current = index;
                      replaceInputRef.current?.click();
                    }}
                    title="Replace image"
                    className="grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white hover:bg-primary"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </button>
                )}
                {(!slot.previousUrl || !onReplaceSlot) && (
                  <button
                    type="button"
                    onClick={() => onRemoveSlot(index)}
                    aria-label="Remove image"
                    className="grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white hover:bg-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
