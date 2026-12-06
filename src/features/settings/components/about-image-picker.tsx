"use client";

import { useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/shared/ui/button";

export interface AboutImageDraft {
  /** URL guardada o vista previa local; "" = sin foto. */
  url: string;
  file?: File;
}

interface AboutImagePickerProps {
  value: AboutImageDraft;
  onChange: (value: AboutImageDraft) => void;
  disabled?: boolean;
}

/** Una sola foto para «Sobre mí»: elegir, cambiar o quitar. Se sube al guardar. */
export function AboutImagePicker({ value, onChange, disabled }: AboutImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-4">
      {value.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value.url} alt="" className="h-28 w-24 rounded-lg object-cover" />
      ) : (
        <div className="flex h-28 w-24 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground">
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
