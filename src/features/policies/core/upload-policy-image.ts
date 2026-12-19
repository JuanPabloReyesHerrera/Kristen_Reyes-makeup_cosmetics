import { dataProvider } from "@/shared/config/data-provider";
import { uploadPublicImage } from "@/shared/supabase/upload-image";

const toDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
    reader.readAsDataURL(file);
  });

/** Sube el QR de pago (carpeta payments/). En modo simulado se guarda como data URL. */
export const uploadPaymentQr = (file: File): Promise<string> =>
  dataProvider === "supabase" ? uploadPublicImage(file, "payments") : toDataUrl(file);
