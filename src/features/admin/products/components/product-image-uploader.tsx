"use client";

import { useRef, type ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import type { ImageDraft } from "../types";

interface ProductImageUploaderProps {
  images: ImageDraft[];
  onChange: (images: ImageDraft[]) => void;
}

export function ProductImageUploader({ images, onChange }: ProductImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const drafts: ImageDraft[] = files.map((file, index) => ({
      id: `new-${Date.now()}-${index}`,
      url: URL.createObjectURL(file),
      file,
    }));
    onChange([...images, ...drafts]);
    e.target.value = "";
  };

  const removeImage = (id: string) => onChange(images.filter((img) => img.id !== id));

  return (
    <div>
      <p className="mb-2 text-sm font-medium">Imágenes</p>
      <div className="grid grid-cols-4 gap-2">
        {images.map((image, index) => (
          <div
            key={image.id}
            className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted"
          >
            {image.url ? (
              // Vista previa de un blob URL local: next/image no aplica aquí.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImagePlus className="h-5 w-5 text-muted-foreground" />
              </div>
            )}
            {index === 0 && (
              <span className="absolute bottom-0 left-0 rounded-tr-md bg-foreground/70 px-1.5 py-0.5 text-[10px] text-background">
                Portada
              </span>
            )}
            <button
              type="button"
              onClick={() => removeImage(image.id)}
              aria-label="Quitar imagen"
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-foreground/70 text-background hover:bg-foreground/90"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <ImagePlus className="h-4 w-4" />
          Agregar
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />
    </div>
  );
}
