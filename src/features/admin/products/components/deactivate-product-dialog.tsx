"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import type { Product } from "@/shared/domain/types";

interface DeactivateProductDialogProps {
  product: Product | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeactivateProductDialog({
  product,
  onCancel,
  onConfirm,
}: DeactivateProductDialogProps) {
  return (
    <AlertDialog open={product !== null} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-heading">
            ¿Desactivar «{product?.name}»?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Dejará de mostrarse en la tienda, pero no se elimina nada: se guarda con
            todo su historial y lo puedes reactivar cuando quieras.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Desactivar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
