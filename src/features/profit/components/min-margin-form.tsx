"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { getMinMarginAction, saveMinMarginAction } from "../providers/actions";
import { validateMinMargin } from "../core/margin";

/** «Margen mínimo» en Datos de la tienda: por debajo, el panel avisa al poner un precio. */
export function MinMarginForm() {
  const [value, setValue] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMinMarginAction().then((n) => setValue(String(n)), () => setMessage({ ok: false, text: "No se pudo leer el margen mínimo." }));
  }, []);

  const save = async () => {
    // Se revisa aquí: en producción Next no muestra el texto de los errores del servidor.
    const error = validateMinMargin(Number(value));
    if (error) return setMessage({ ok: false, text: error });
    setSaving(true);
    try {
      const saved = await saveMinMarginAction(Number(value));
      setValue(String(saved));
      setMessage({ ok: true, text: "Guardado." });
    } catch (error) {
      setMessage({ ok: false, text: error instanceof Error ? error.message : "No se pudo guardar." });
    }
    setSaving(false);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <div>
        <h2 className="font-heading text-lg font-semibold">Margen mínimo</h2>
        <p className="text-sm text-muted-foreground">
          Parte del precio que te queda como ganancia. Si cuesta 70 y lo vendes a 100, el margen es 30 %.
          Si un producto queda por debajo, Productos te avisa (igual puedes guardarlo). Solo lo ves tú.
        </p>
      </div>
      <div className="flex items-end gap-3">
        <div>
          <Label htmlFor="min-margin" className="mb-1.5 block">Margen mínimo (%)</Label>
          <Input
            id="min-margin"
            type="number"
            min="0"
            max="95"
            step="1"
            inputMode="numeric"
            className="w-28"
            value={value}
            onChange={(e) => { setValue(e.target.value); setMessage(null); }}
          />
        </div>
        <Button type="button" onClick={save} disabled={saving || value === ""}>
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </div>
      {message && (
        <p role="status" className={`text-sm ${message.ok ? "text-success" : "text-destructive"}`}>{message.text}</p>
      )}
    </section>
  );
}
