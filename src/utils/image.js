const resolveBackendBase = () => {
  const envBase =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_FILE_BASE) ||
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
    "";

  if (envBase) {
    return envBase.replace(/\/api\/?$/, "");
  }

  if (typeof window !== "undefined" && window.location?.hostname) {
    const protocol = window.location.protocol || "http:";
    return `${protocol}//${window.location.hostname}:5000`;
  }

  return "http://localhost:5000";
};

export const fileBase = resolveBackendBase();
export const apiBase = `${fileBase}/api`;

const asArray = (value) => value.filter(Boolean);
const isAbsoluteUrl = (value) =>
  typeof value === "string" &&
  (value.startsWith("http://") || value.startsWith("https://"));

const normalizeUploadValue = (value) => {
  if (!value || typeof value !== "string") return "";

  const trimmed = value.trim();
  if (!trimmed) return "";

  if (isAbsoluteUrl(trimmed)) return trimmed;

  const normalized = trimmed.replace(/\\/g, "/");
  const uploadsIndex = normalized.toLowerCase().lastIndexOf("/uploads/");

  if (uploadsIndex >= 0) {
    return normalized.slice(uploadsIndex + "/uploads/".length);
  }

  if (normalized.toLowerCase().startsWith("uploads/")) {
    return normalized.slice("uploads/".length);
  }

  return normalized.replace(/^\/+/, "");
};

export const getUploadedFileUrl = (value) => {
  const normalized = normalizeUploadValue(value);

  if (!normalized) return "";
  if (isAbsoluteUrl(normalized)) return normalized;

  return normalized
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .reduce((url, segment) => `${url}/${segment}`, `${fileBase}/uploads`);
};

export const getCowImageValue = (cow) => {
  if (!cow || typeof cow !== "object") return "";

  return asArray([
    cow.photo,
    cow.photoUrl,
    cow.photoURL,
    cow.image,
    cow.imageUrl,
    cow.imageURL,
  ])[0] || "";
};

export const getUserProfileImageValue = (user) => {
  if (!user || typeof user !== "object") return "";

  return asArray([
    user.profileImage,
    user.profilePic,
    user.avatar,
    user.photo,
    user.photoURL,
    user.photoUrl,
    user.image,
    user.imageUrl,
    user.imageURL,
  ])[0] || "";
};

export const getCowImageUrl = (cow) => getUploadedFileUrl(getCowImageValue(cow));

export const getUserProfileImageUrl = (user) =>
  getUploadedFileUrl(getUserProfileImageValue(user));
