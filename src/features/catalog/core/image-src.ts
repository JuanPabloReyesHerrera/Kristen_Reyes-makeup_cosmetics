/**
 * Normaliza la ruta de una imagen: los datos de ejemplo usan rutas relativas
 * ("assets/..."), que fallan fuera de "/". Las URL absolutas se dejan igual.
 */
export const imageSrc = (src: string): string => {
  if (/^(https?:)?\/\//.test(src) || src.startsWith("/") || src.startsWith("data:")) {
    return src;
  }
  return `/${src}`;
};
