"use client";

import { useRef, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, ImagePlus, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { MAX_HERO_IMAGES } from "../core/settings";

export interface HeroImageDraft {
  id: string;
  /** URL guardada o vista previa local (blob) de una foto nueva. */
  url: string;
  /** Presente solo en fotos nuevas, que se suben al guardar. */
  file?: File;
}

interface HeroImagesEditorProps {
  images: HeroImageDraft[];
  onChange: (images: HeroImageDraft[]) => void;
  disabled?: boolean;
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

export function HeroImagesEditor({ images, onChange, disabled }: HeroImagesEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const room = MAX_HERO_IMAGES - images.length;

  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, room);
    onChange([
      ...images,
      ...files.map((file, index) => ({
        id: `new-${Date.now()}-${index}`,
        url: URL.createObjectURL(file),
        file,
      })),
    ]);
    e.target.value = "";
  };

  return (
    <div className="space-y-3">
      {images.length > 0 && (
        <ol className="space-y-2">
          {images.map((image, index) => (
            <li
              key={image.id}
              className="flex items-center gap-3 rounded-lg border border-border bg-background p-2"
            >
              <span className="w-5 text-center text-sm text-muted-foreground">{index + 1}</span>
              {/* Vista previa (blob o URL pública): next/image no aplica a blobs. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="h-16 w-28 rounded-md object-cover" />
              <span className="flex-1 truncate text-xs text-muted-foreground">
                {image.file ? `${image.file.name} · se sube al guardar` : "Guardada"}
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Subir en el orden"
                  disabled={disabled || index === 0}
                  onClick={() => onChange(move(images, index, index - 1))}
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Bajar en el orden"
                  disabled={disabled || index === images.length - 1}
                  onClick={() => onChange(move(images, index, index + 1))}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Quitar foto"
                  disabled={disabled}
                  onClick={() => onChange(images.filter((item) => item.id !== image.id))}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <Button
        type="button"
        variant="outline"
        disabled={disabled || room <= 0}
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus className="mr-1.5 h-4 w-4" />
        Agregar fotos
      </Button>
      <p className="text-xs text-muted-foreground">
        Se muestran en este orden, una tras otra. Hasta {MAX_HERO_IMAGES} fotos de 5 MB; mejor
        horizontales.
      </p>

      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleFiles} />
    </div>
  );
}
