"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

export interface ImageDraft {
  /** URL guardada o vista previa local; "" = sin foto. */
  url: string;
  file?: File;
}

/** Resultado de revisar un archivo: con `error` no se acepta; con `warning` se acepta y se avisa. */
export interface ImageCheck {
  error?: string;
  warning?: string;
}

interface ImagePickerProps {
  value: ImageDraft;
  onChange: (value: ImageDraft) => void;
  disabled?: boolean;
  /** Tamaño y forma de la vista previa (por defecto vertical, 24×28). */
  previewClassName?: string;
  /** Tipos que ofrece el selector de archivos (por defecto, cualquier imagen). */
  accept?: string;
  /** Revisa el archivo elegido antes de aceptarlo. */
  validate?: (file: File) => Promise<ImageCheck>;
}

/** Una sola foto: elegir, cambiar o quitar. El archivo se sube al guardar (lo hace quien lo usa). */
export function ImagePicker({
  value,
  onChange,
  disabled,
  previewClassName = "h-28 w-24",
  accept = "image/*",
  validate,
}: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [check, setCheck] = useState<ImageCheck>({});

  const pick = async (file: File) => {
    const result = validate ? await validate(file) : {};
    setCheck(result);
    if (!result.error) onChange({ url: URL.createObjectURL(file), file });
  };

  return (
    <div className="space-y-2">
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
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={() => {
                setCheck({});
                onChange({ url: "" });
              }}
            >
              <X className="mr-1 h-4 w-4" />
              Quitar
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void pick(file);
            e.target.value = "";
          }}
        />
      </div>
      {check.error && <p className="text-xs text-destructive">{check.error}</p>}
      {!check.error && check.warning && <p className="text-xs text-warning">{check.warning}</p>}
    </div>
  );
}
