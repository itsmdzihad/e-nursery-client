import React, { useRef, useState } from "react";
import { ImagePlus, Link2, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  onChange: (nextValue: string) => void;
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
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const dataUrl = await readFileAsDataUrl(file);
    onChange(dataUrl);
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
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setShowUrlInput((prev) => !prev)}
            title="Use image URL instead"
            className="h-8 w-8"
          >
            <Link2 className="h-3.5 w-3.5" />
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onChange("")}
              title="Remove image"
              className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {showUrlInput && (
        <Input
          value={value.startsWith("data:") ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste an image URL (https://...)"
          className="h-9 text-xs placeholder:text-muted-foreground"
        />
      )}
    </div>
  );
};

interface MultiImageUploadProps {
  values: string[];
  onChange: (nextValues: string[]) => void;
}

export const MultiImageUpload: React.FC<MultiImageUploadProps> = ({
  values,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [showUrlBox, setShowUrlBox] = useState(false);

  const cleanImages = values.filter((img) => img.trim().length > 0);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (imageFiles.length === 0) return;

    const uploaded = await Promise.all(imageFiles.map(readFileAsDataUrl));
    onChange([...cleanImages, ...uploaded]);
  };

  const removeAt = (index: number) => {
    onChange(cleanImages.filter((_, i) => i !== index));
  };

  const addUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    onChange([...cleanImages, trimmed]);
    setUrlDraft("");
    setShowUrlBox(false);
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
          "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/30 px-4 py-5 text-center transition-colors",
          dragging && "border-primary bg-primary/5",
        )}
      >
        <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary">
          <UploadCloud className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            Drop product images here or browse from your PC
          </p>
          <p className="text-xs text-muted-foreground">
            Select multiple PNG, JPG, or WEBP files at once
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="gap-1.5"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Upload Images
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowUrlBox((prev) => !prev)}
            className="gap-1.5 text-xs text-muted-foreground"
          >
            <Link2 className="h-3.5 w-3.5" />
            Add by URL
          </Button>
        </div>
      </div>

      {showUrlBox && (
        <div className="flex items-center gap-2">
          <Input
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="h-9 flex-1 text-xs placeholder:text-muted-foreground"
          />
          <Button type="button" size="sm" onClick={addUrl}>
            Add
          </Button>
        </div>
      )}

      {cleanImages.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {cleanImages.map((src, index) => (
            <div
              key={`${src.slice(0, 32)}-${index}`}
              className="group relative overflow-hidden rounded-lg border border-border bg-muted"
            >
              <img
                src={src}
                alt={`Product upload ${index + 1}`}
                className="h-24 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(index)}
                aria-label="Remove uploaded image"
                className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white opacity-90 transition-opacity hover:bg-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
