import { backendBase, apiBase } from "./api";

export const fileBase = backendBase;
export { apiBase };

const asArray = (value) => value.filter(Boolean);

export const getUploadedFileUrl = (value) => {
  if (!value || typeof value !== "string") return "";

  if (value.startsWith("http://") || value.startsWith("https://")) {
    if (
      value.includes("res.cloudinary.com/") &&
      value.toLowerCase().includes(".pdf") &&
      value.includes("/image/upload/")
    ) {
      return value.replace("/image/upload/", "/raw/upload/");
    }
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

export const getCowImageUrl = (cow) =>
  getUploadedFileUrl(getCowImageValue(cow));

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
