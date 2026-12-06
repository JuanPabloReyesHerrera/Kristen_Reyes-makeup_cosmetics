"use client";

import { Plus, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import type { CharacteristicDraft } from "../types";

interface ProductCharacteristicsEditorProps {
  items: CharacteristicDraft[];
  onChange: (items: CharacteristicDraft[]) => void;
}

export function ProductCharacteristicsEditor({
  items,
  onChange,
}: ProductCharacteristicsEditorProps) {
  const update = (id: string, key: "label" | "value", text: string) =>
    onChange(items.map((item) => (item.id === id ? { ...item, [key]: text } : item)));

  const remove = (id: string) => onChange(items.filter((item) => item.id !== id));

  const add = () =>
    onChange([...items, { id: `new-${Date.now()}`, label: "", value: "" }]);

  return (
    <div>
      <p className="mb-2 text-sm font-medium">Características</p>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex gap-2">
            <Input
              placeholder="Ej: Acabado"
              value={item.label}
              onChange={(e) => update(item.id, "label", e.target.value)}
            />
            <Input
              placeholder="Ej: Mate"
              value={item.value}
              onChange={(e) => update(item.id, "value", e.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(item.id)}
              aria-label="Quitar característica"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      <Button type="button" variant="outline" size="sm" className="mt-2" onClick={add}>
        <Plus className="mr-1.5 h-3.5 w-3.5" />
        Añadir característica
      </Button>
    </div>
  );
}
