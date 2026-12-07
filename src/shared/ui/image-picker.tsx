"use client";

import { useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

export interface ImageDraft {
  /** URL guardada o vista previa local; "" = sin foto. */
  url: string;
  file?: File;
}

interface ImagePickerProps {
  value: ImageDraft;
  onChange: (value: ImageDraft) => void;
  disabled?: boolean;
  /** Tamaño y forma de la vista previa (por defecto vertical, 24×28). */
  previewClassName?: string;
}

/** Una sola foto: elegir, cambiar o quitar. El archivo se sube al guardar (lo hace quien lo usa). */
export function ImagePicker({ value, onChange, disabled, previewClassName = "h-28 w-24" }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-4">
      {value.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value.url} alt="" className={cn("rounded-lg object-cover", previewClassName)} />
      ) : (
        <div className={cn("flex items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground", previewClassName)}>
          <ImagePlus className="h-5 w-5" />
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => inputRef.current?.click()}>
          {value.url ? "Cambiar foto" : "Elegir foto"}
        </Button>
        {value.url && (
          <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => onChange({ url: "" })}>
            <X className="mr-1 h-4 w-4" />
            Quitar
          </Button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onChange({ url: URL.createObjectURL(file), file });
          e.target.value = "";
        }}
      />
    </div>
  );
}
