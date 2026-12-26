/** Largo máximo del nombre en la consulta de asesoría. */
export const MAX_CONSULTATION_NAME = 60;

/** Ocasiones que la clienta puede marcar (opcional) y cómo se dicen en el mensaje. */
export const CONSULTATION_OCCASIONS = [
  { id: "social", label: "Evento social", phrase: "maquillaje para un evento social" },
  { id: "novia", label: "Novia", phrase: "maquillaje de novia" },
  { id: "graduacion", label: "Graduación", phrase: "maquillaje para una graduación" },
  { id: "clase", label: "Clase de automaquillaje", phrase: "una clase de automaquillaje" },
] as const;

export type ConsultationOccasion = (typeof CONSULTATION_OCCASIONS)[number]["id"];

/** Texto que llega al WhatsApp de Kristen. Nombre y ocasión son opcionales. */
export function consultationMessage(name: string, occasion: ConsultationOccasion | null): string {
  const cleanName = name.trim().replace(/\s+/g, " ").slice(0, MAX_CONSULTATION_NAME);
  const greeting = cleanName ? `Hola, soy ${cleanName}.` : "Hola.";
  const phrase =
    CONSULTATION_OCCASIONS.find((o) => o.id === occasion)?.phrase ?? "una asesoría de maquillaje";
  return `${greeting} Me gustaría consultar por ${phrase}. ¿Me pasas precios y disponibilidad?`;
}

/** Enlace `wa.me` al número de asesorías con el mensaje escrito. */
export function consultationLink(phone: string, name: string, occasion: ConsultationOccasion | null): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(consultationMessage(name, occasion))}`;
}
