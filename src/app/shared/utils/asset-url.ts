import { environment } from "../../../environments/environment.development";

const baseUrl = environment.BACKEND_API_BASE_URL.replace(/\/+$/, "");
const storagePath = environment.STORAGE_PATH;
const logoPath = environment.LOGO_PATH;

export function assetUrl(
  path: string | null | undefined,
  directory = "storage"
): string | null {
  if (!path) {
    return null;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalizedDirectory = directory.replace(/^\/+|\/+$/g, "");
  const normalizedPath = path.replace(/^\/+/, "");

  return normalizedDirectory
    ? `${baseUrl}/${normalizedDirectory}/${normalizedPath}`
    : `${baseUrl}/${normalizedPath}`;
}

export function storageUrl(path: string | null | undefined): string | null {
  return assetUrl(path, storagePath);
}

export function logoUrl(path: string | null | undefined): string | null {
  return assetUrl(path, logoPath);
}
