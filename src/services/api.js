const API = "http://localhost:5000/api";

export const getCows = async () => {
  const res = await fetch(`${API}/cow`);
  return res.json();
};

export const getCow = async (id) => {
  const res = await fetch(`${API}/cow/${id}`);
  return res.json();
};

export const getCowScans = async (cowId) => {
  const res = await fetch(`${API}/scan/cow/${cowId}`);
  return res.json();
};