const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

export function resolveImageUrl(path?: string | null) {
  if (!path) return "";

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const backendBaseUrl = API_BASE_URL.replace(/\/api\/?$/, "");

  return `${backendBaseUrl}/${path.replace(/^\/+/, "")}`;
}