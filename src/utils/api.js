const DEFAULT_BACKEND_BASE = "https://lsdguard.onrender.com";

export const resolveBackendBase = () => {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) {
    return import.meta.env.VITE_API_BASE.replace(/\/+$/, "");
  }

  return DEFAULT_BACKEND_BASE;
};

export const backendBase = resolveBackendBase();
export const apiBase = `${backendBase}/api`;
