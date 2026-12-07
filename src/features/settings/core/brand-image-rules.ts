// Reglas para los logos y el ícono de la pestaña, para que se vean bien en la tienda.
// Las medidas y la transparencia se revisan en el navegador al elegir el archivo
// (checkBrandImage); el formato también lo revisa el servidor al guardar.

export type BrandImageKind = "logo" | "favicon";

interface BrandImageRule {
  types: string[];
  typesLabel: string;
  maxBytes: number;
  minWidth: number;
  /** Proporción ancho / alto permitida. */
  minRatio: number;
  maxRatio: number;
  shapeLabel: string;
}

export const BRAND_IMAGE_RULES: Record<BrandImageKind, BrandImageRule> = {
  logo: {
    types: ["image/png", "image/webp"],
    typesLabel: "PNG o WebP",
    maxBytes: 1024 * 1024,
    minWidth: 240,
    minRatio: 1,
    maxRatio: 6,
    shapeLabel: "horizontal o cuadrado (hasta 6 veces más ancho que alto)",
  },
  favicon: {
    types: ["image/png", "image/webp"],
    typesLabel: "PNG o WebP",
    maxBytes: 512 * 1024,
    minWidth: 64,
    minRatio: 0.9,
    maxRatio: 1.1,
    shapeLabel: "cuadrado",
  },
};

/** Extensiones que acepta el servidor para cada tipo (las URL de Storage terminan en ellas). */
export const BRAND_IMAGE_EXTENSIONS = ["png", "webp"];

export interface BrandImageCheck {
  /** Si hay error, la imagen no se acepta. */
  error?: string;
  /** Aviso: se acepta, pero puede verse mal. */
  warning?: string;
}

const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

/** Reglas que no necesitan abrir la imagen (función pura). */
export function checkBrandImageMeta(
  kind: BrandImageKind,
  file: { type: string; size: number },
  size?: { width: number; height: number },
): string | null {
  const rule = BRAND_IMAGE_RULES[kind];
  if (!rule.types.includes(file.type)) return `Formato no admitido: usa ${rule.typesLabel}.`;
  if (file.size > rule.maxBytes) return `Pesa ${kb(file.size)}: el máximo es ${kb(rule.maxBytes)}.`;
  if (!size) return null;
  if (size.width < rule.minWidth)
    return `Mide ${size.width} px de ancho: el mínimo es ${rule.minWidth} px.`;
  const ratio = size.width / size.height;
  if (ratio < rule.minRatio || ratio > rule.maxRatio)
    return `Mide ${size.width} × ${size.height} px: debe ser ${rule.shapeLabel}.`;
  return null;
}

/** ¿Las esquinas de la imagen son transparentes? (señal de un logo sin recuadro de fondo). */
function hasTransparentCorners(image: HTMLImageElement): boolean {
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(image.naturalWidth, 200);
  canvas.height = Math.max(1, Math.round((canvas.width * image.naturalHeight) / image.naturalWidth));
  const context = canvas.getContext("2d");
  if (!context) return true; // si no se puede revisar, no se avisa
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const corners: [number, number][] = [
    [0, 0],
    [canvas.width - 1, 0],
    [0, canvas.height - 1],
    [canvas.width - 1, canvas.height - 1],
  ];
  return corners.some(([x, y]) => context.getImageData(x, y, 1, 1).data[3] < 250);
}

const loadImage = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo abrir la imagen"));
    };
    image.src = url;
  });

/** Revisa un logo o ícono antes de aceptarlo (solo en el navegador). */
export async function checkBrandImage(kind: BrandImageKind, file: File): Promise<BrandImageCheck> {
  const metaError = checkBrandImageMeta(kind, file);
  if (metaError) return { error: metaError };
  let image: HTMLImageElement;
  try {
    image = await loadImage(file);
  } catch {
    return { error: "No se pudo abrir la imagen. Prueba con otro archivo." };
  }
  const sizeError = checkBrandImageMeta(kind, file, { width: image.naturalWidth, height: image.naturalHeight });
  if (sizeError) return { error: sizeError };
  if (kind === "logo" && !hasTransparentCorners(image))
    return { warning: "No tiene fondo transparente: se verá con un recuadro de fondo en el menú." };
  return {};
}
