/** Largo máximo del nombre en el formulario de cita. */
export const MAX_APPOINTMENT_NAME = 60;

/** «2027-01-09» → «sábado, 9 de enero de 2027». Devuelve "" si la fecha no es válida. */
export function formatAppointmentDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return "";
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== isoDate) return "";
  return new Intl.DateTimeFormat("es-BO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Fecha de hoy en la zona horaria del navegador, como «YYYY-MM-DD». */
export function todayIso(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Revisa el formulario. Devuelve el mensaje de error o null. */
export function validateAppointment(name: string, isoDate: string, today: string): string | null {
  if (!name.trim()) return "Escribe tu nombre";
  if (name.trim().length > MAX_APPOINTMENT_NAME) return `El nombre puede tener hasta ${MAX_APPOINTMENT_NAME} caracteres`;
  if (!formatAppointmentDate(isoDate)) return "Elige la fecha";
  if (isoDate < today) return "Elige una fecha de hoy en adelante";
  return null;
}

/** Texto que llega al WhatsApp de Kristen. */
export function appointmentMessage(name: string, isoDate: string): string {
  return `Hola, soy ${name.trim().replace(/\s+/g, " ")}. Quiero agendar una cita de maquillaje para el ${formatAppointmentDate(isoDate)}. ¿Tienes disponibilidad?`;
}

/** Enlace `wa.me` al número de citas con el mensaje escrito. */
export function appointmentLink(phone: string, name: string, isoDate: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(appointmentMessage(name, isoDate))}`;
}
