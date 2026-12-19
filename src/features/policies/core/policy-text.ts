/** Bloques de un texto de política: «## » es un subtítulo, «- » un punto de lista y el resto párrafos. */
export type PolicyBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

export function parsePolicyText(text: string): PolicyBlock[] {
  const blocks: PolicyBlock[] = [];
  // Una línea en blanco cierra el párrafo o la lista: cada trozo empieza sin bloque abierto.
  for (const chunk of text.split(/\n\s*\n/)) {
    let open: PolicyBlock | null = null;
    for (const raw of chunk.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith("## ")) {
        blocks.push({ type: "heading", text: line.slice(3).trim() });
        open = null;
      } else if (line.startsWith("- ")) {
        if (open?.type === "list") open.items.push(line.slice(2).trim());
        else blocks.push((open = { type: "list", items: [line.slice(2).trim()] }));
      } else if (open?.type === "paragraph") open.text += `\n${line}`;
      else blocks.push((open = { type: "paragraph", text: line }));
    }
  }
  return blocks;
}
