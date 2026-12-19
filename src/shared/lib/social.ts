import type { SocialLink, SocialPlatform } from "@/shared/domain/types";

interface PlatformInfo {
  id: SocialPlatform;
  label: string;
  /** Ejemplo para el campo del panel. */
  placeholder: string;
  /** Dominios aceptados, sin «www.» ni «m.». */
  hosts: string[];
  username: RegExp;
  profileUrl: (username: string) => string;
  /** Primeras partes de la ruta que no son un perfil (publicaciones, búsquedas…). */
  notProfile?: string[];
}

export const SOCIAL_PLATFORMS: PlatformInfo[] = [
  {
    id: "instagram",
    label: "Instagram",
    placeholder: "@usuario",
    hosts: ["instagram.com"],
    username: /^[a-z0-9._]{1,30}$/i,
    profileUrl: (u) => `https://www.instagram.com/${u}`,
    notProfile: ["p", "reel", "reels", "stories", "explore", "share"],
  },
  {
    id: "facebook",
    label: "Facebook",
    placeholder: "usuario o enlace de la página",
    hosts: ["facebook.com", "fb.com"],
    username: /^[a-z0-9.-]{3,80}$/i,
    profileUrl: (u) => `https://www.facebook.com/${u}`,
    notProfile: ["watch", "reel", "photo", "photo.php", "story.php", "permalink.php", "marketplace", "events"],
  },
  {
    id: "tiktok",
    label: "TikTok",
    placeholder: "@usuario",
    hosts: ["tiktok.com"],
    username: /^[a-z0-9._]{2,24}$/i,
    profileUrl: (u) => `https://www.tiktok.com/@${u}`,
  },
  {
    id: "youtube",
    label: "YouTube",
    placeholder: "@canal o enlace del canal",
    hosts: ["youtube.com"],
    username: /^[\p{L}\p{N}._·-]{3,30}$/u,
    profileUrl: (u) => `https://www.youtube.com/@${encodeURIComponent(u)}`,
  },
  {
    id: "x",
    label: "X",
    placeholder: "@usuario",
    hosts: ["x.com", "twitter.com"],
    username: /^[a-z0-9_]{1,15}$/i,
    profileUrl: (u) => `https://x.com/${u}`,
    notProfile: ["i", "home", "search", "explore", "intent", "share", "hashtag"],
  },
];

const platformInfo = (platform: string) => SOCIAL_PLATFORMS.find((p) => p.id === platform);

export const socialLabel = (platform: SocialPlatform) => platformInfo(platform)?.label ?? platform;

/** Enlace pegado → host sin «www.»/«m.» y partes de la ruta; null si no es un enlace web. */
function readUrl(value: string) {
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return {
      host: url.hostname.toLowerCase().replace(/^(www|m)\./, ""),
      parts: url.pathname.split("/").filter(Boolean).map(decodeURIComponent),
      id: url.searchParams.get("id") ?? "",
    };
  } catch {
    return null;
  }
}

/**
 * Convierte lo que escribe Kristen («usuario», «@usuario» o el enlace del perfil) en el
 * enlace limpio que se guarda. null = no es una cuenta válida de esa red.
 * Un enlace ya limpio queda igual, así que el servidor puede volver a pasarlo.
 */
export function toSocialUrl(platform: SocialPlatform, account: string): string | null {
  const info = platformInfo(platform);
  const value = account.trim();
  if (!info || !value) return null;

  const fromUsername = (username: string) => (info.username.test(username) ? info.profileUrl(username) : null);
  if (!value.includes("/")) return fromUsername(value.replace(/^@/, ""));

  const url = readUrl(value);
  if (!url || !info.hosts.includes(url.host) || !url.parts.length) return null;
  const [first, second, third] = url.parts;
  if (info.notProfile?.includes(first.toLowerCase())) return null;

  if (platform === "facebook") {
    // Perfiles y páginas sin nombre de usuario, y los enlaces de «Compartir» de la app.
    if (first === "profile.php") return /^\d+$/.test(url.id) ? `https://www.facebook.com/profile.php?id=${url.id}` : null;
    if (["people", "pages", "p", "share", "groups"].includes(first))
      return second
        ? `https://www.facebook.com/${[first, second, third].filter(Boolean).map(encodeURIComponent).join("/")}`
        : null;
  }
  if (platform === "youtube" && ["channel", "c", "user"].includes(first))
    return second ? `https://www.youtube.com/${first}/${encodeURIComponent(second)}` : null;
  // En TikTok y YouTube el perfil siempre lleva @; sin él es un video u otra página.
  if ((platform === "tiktok" || platform === "youtube") && !first.startsWith("@")) return null;

  return fromUsername(first.replace(/^@/, ""));
}

/** «@usuario» para mostrar; "" si el enlace no lleva nombre de usuario (p. ej. profile.php?id=…). */
export function socialHandle({ platform, url }: Pick<SocialLink, "platform" | "url">): string {
  const parts = readUrl(url)?.parts ?? [];
  const username = parts[0]?.replace(/^@/, "") ?? "";
  if (parts.length !== 1 || username === "profile.php") return "";
  return platform === "facebook" ? username : `@${username}`;
}

/** La cuenta principal primero; las demás conservan su orden. */
export const primaryFirst = (links: SocialLink[]) =>
  [...links].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
