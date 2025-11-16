const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080"
).replace(/\/$/, "");

const ensureLeadingSlash = (path: string) =>
  path.startsWith("/") ? path : `/${path}`;

export const apiUrl = (path: string) =>
  `${API_BASE_URL}${ensureLeadingSlash(path)}`;
