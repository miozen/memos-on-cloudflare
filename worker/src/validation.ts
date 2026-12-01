export const VALID_MEMO_VISIBILITIES = new Set(["PUBLIC", "PROTECTED", "PRIVATE"]);
export const VALID_ROW_STATUSES = new Set(["NORMAL", "ARCHIVED"]);

export function createPlaceholders(count: number): string {
  return Array.from({ length: count }, () => "?").join(", ");
}

export function chunkValues<T>(values: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < values.length; index += size) {
    chunks.push(values.slice(index, index + size));
  }
  return chunks;
}

export function parsePageSize(raw: string | undefined, defaultSize = 50, maxSize = 1000): number {
  if (!raw) {
    return defaultSize;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return defaultSize;
  }
  return Math.min(Math.floor(parsed), maxSize);
}

export function parsePageTokenOffset(pageToken: string | undefined): number {
  if (!pageToken) {
    return 0;
  }
  try {
    const decoded = atob(pageToken).trim();
    if (!/^\d+$/.test(decoded)) {
      return 0;
    }
    const offset = Number(decoded);
    return Number.isSafeInteger(offset) && offset >= 0 ? offset : 0;
  } catch {
    return 0;
  }
}

export function parseIsoTimestampSeconds(value: unknown): number | undefined | null {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.floor(value) : null;
  }
  if (typeof value !== "string") {
    return null;
  }
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) {
    return null;
  }
  return Math.floor(ms / 1000);
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) {
    return fallback;
  }
  try {
    return (JSON.parse(raw) as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export function normalizeUserRoleInput(value: unknown): "ADMIN" | "USER" | undefined {
  if (value === 2 || value === "ADMIN") {
    return "ADMIN";
  }
  if (value === 3 || value === "USER") {
    return "USER";
  }
  return undefined;
}

export function isUniqueConstraintError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return message.includes("UNIQUE constraint failed") || message.includes("SQLITE_CONSTRAINT_UNIQUE");
}

export function extractMentionUsernames(content: string): string[] {
  if (!content) {
    return [];
  }

  // Strip fenced code blocks and inline code spans so code examples don't trigger mentions.
  const stripped = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`\n]+`/g, " ");

  const usernames = new Set<string>();
  const mentionRegex = /(^|[^A-Za-z0-9_-])@([A-Za-z0-9_-]{1,32})/g;
  let match: RegExpExecArray | null;
  while ((match = mentionRegex.exec(stripped)) !== null) {
    const candidate = match[2];
    if (/[A-Za-z0-9]/.test(candidate)) {
      usernames.add(candidate.toLowerCase());
    }
  }
  return [...usernames];
}

const DEFAULT_MAX_PUBLIC_HTTP_URL_LENGTH = 2048;

export function isBlockedPublicHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!host || host === "localhost" || host.endsWith(".localhost") || host === "metadata.google.internal") {
    return true;
  }
  if (
    host === "::" ||
    host === "::1" ||
    (host.includes(":") && (host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80:")))
  ) {
    return true;
  }
  if (host.startsWith("::ffff:")) {
    const mapped = host.slice("::ffff:".length);
    if (mapped.includes(".")) {
      return isBlockedPublicHostname(mapped);
    }
    const hexMatch = mapped.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexMatch) {
      const hi = Number.parseInt(hexMatch[1], 16);
      const lo = Number.parseInt(hexMatch[2], 16);
      const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
      return isBlockedPublicHostname(ipv4);
    }
  }

  const ipv4Parts = host.split(".");
  if (ipv4Parts.length !== 4) {
    return false;
  }

  const octets = ipv4Parts.map((part) => Number(part));
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    return false;
  }

  const [first, second] = octets;
  return (
    first === 0 ||
    first === 10 ||
    first === 127 ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
  );
}

export function normalizePublicHttpUrl(
  rawUrl: string | undefined,
  maxLength = DEFAULT_MAX_PUBLIC_HTTP_URL_LENGTH,
): string | undefined {
  const trimmedUrl = rawUrl?.trim();
  if (!trimmedUrl || trimmedUrl.length > maxLength) {
    return undefined;
  }

  try {
    const url = new URL(trimmedUrl);
    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      url.username ||
      url.password ||
      isBlockedPublicHostname(url.hostname)
    ) {
      return undefined;
    }
    url.hash = "";
    return url.toString();
  } catch {
    return undefined;
  }
}
