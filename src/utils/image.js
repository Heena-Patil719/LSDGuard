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

export const getUploadedFileUrl = (value) => {
  if (!value || typeof value !== "string") return "";

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  return `${fileBase}/uploads/${encodeURIComponent(value)}`;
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
