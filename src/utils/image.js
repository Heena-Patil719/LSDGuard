// ✅ ALWAYS use production backend (fixes mobile + server error)
const resolveBackendBase = () => {
  return "https://lsdguard.onrender.com";
};

export const fileBase = resolveBackendBase();
export const apiBase = `${fileBase}/api`;

// ------------------ HELPERS ------------------

const asArray = (value) => value.filter(Boolean);

// ------------------ FILE URL ------------------

export const getUploadedFileUrl = (value) => {
  if (!value || typeof value !== "string") return "";

  // If already full URL → return as is
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  return `${fileBase}/uploads/${encodeURIComponent(value)}`;
};

// ------------------ COW IMAGE ------------------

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

export const getCowImageUrl = (cow) =>
  getUploadedFileUrl(getCowImageValue(cow));

// ------------------ USER IMAGE ------------------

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

export const getUserProfileImageUrl = (user) =>
  getUploadedFileUrl(getUserProfileImageValue(user));