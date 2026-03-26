import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { getUserProfileImageUrl } from "../utils/image";
import { useResolvedImage } from "../hooks/useResolvedImage";
import { apiBase } from "../utils/api";

export default function EditProfile() {
  const navigate = useNavigate();
  const storedUser = useMemo(
    () => JSON.parse(localStorage.getItem("user") || "{}"),
    []
  );
  const { t } = useLanguage();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    location: "",
    role: "Farmer",
  });

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [localPreview, setLocalPreview] = useState("");
  const [selectedPhotoName, setSelectedPhotoName] = useState("");
  const [imageBroken, setImageBroken] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const resolvedPreview = useResolvedImage(preview);

  useEffect(() => {
    const loadUserProfile = async () => {
      if (!storedUser?._id) {
        return;
      }

      try {
        const res = await fetch(`${apiBase}/user/${storedUser._id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || t("profile.fetchFailed"));
        }

        setForm({
          name: data.name || "",
          mobile: data.mobile || "",
          email: data.email || "",
          location: data.location || data.village || "",
          role: data.role || "Farmer",
        });

        localStorage.setItem("user", JSON.stringify(data));

        setPreview(getUserProfileImageUrl(data));
        setLocalPreview("");
        setSelectedPhotoName("");
        setImageBroken(false);
      } catch (err) {
        console.error(err);

        if (storedUser) {
          setForm({
            name: storedUser.name || "",
            mobile: storedUser.mobile || "",
            email: storedUser.email || "",
            location: storedUser.location || storedUser.village || "",
            role: storedUser.role || "Farmer",
          });

          setPreview(getUserProfileImageUrl(storedUser));
          setLocalPreview("");
          setSelectedPhotoName("");
          setImageBroken(false);
        }
      }
    };

    loadUserProfile();
  }, [storedUser?._id, t]);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    setPhoto(file);
    setSelectedPhotoName(file?.name || "");
    setSaveSuccess("");

    if (!file) {
      setLocalPreview("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setLocalPreview(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => {
      console.error("Failed to preview selected profile image");
      setLocalPreview("");
    };
    reader.readAsDataURL(file);

    setImageBroken(false);
  };

  const handleMobileChange = (e) => {
    const value = e.target.value;
    if (/^\d{0,10}$/.test(value)) {
      setForm({ ...form, mobile: value });
      setSaveSuccess("");
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Location is not supported on this device.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const data = await response.json();
          const address = data?.address || {};
          const area =
            address.suburb ||
            address.neighbourhood ||
            address.village ||
            address.town ||
            address.city ||
            "";
          const city = address.city || address.town || address.state_district || "";
          const nextLocation = [area, city].filter(Boolean).join(", ");

          if (nextLocation) {
            setForm((current) => ({ ...current, location: nextLocation }));
          } else {
            alert("Unable to detect your location.");
          }
        } catch (error) {
          console.error("Location lookup failed:", error);
          alert("Unable to fetch location.");
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error("Location permission denied:", error);
        setLocationLoading(false);
        alert("Location permission denied.");
      },
    );
  };

  const handleSave = async () => {
    if (!/^\d{10}$/.test(form.mobile)) {
      alert(t("profile.mobileExact"));
      return;
    }

    const formData = new FormData();
    Object.keys(form).forEach((key) => {
      formData.append(key, form[key]);
    });

    if (photo) {
      formData.append("profileImage", photo);
    }

    try {
      const res = await fetch(`${apiBase}/user/update/${storedUser._id}`, {
        method: "PUT",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || t("profile.updateFailed"));
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      setPreview(getUserProfileImageUrl(data));
      setLocalPreview("");
      setSelectedPhotoName("");
      setPhoto(null);
      setImageBroken(false);
      setSaveSuccess(t("profile.updated"));
    } catch (err) {
      console.error(err);
      alert(t("profile.serverError"));
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <button style={styles.backBtn} onClick={() => navigate(-1)} aria-label="Go back">
          {"<-"}
        </button>
        <div>
          <div style={styles.eyebrow}>{t("profile.eyebrow")}</div>
          <h2 style={styles.title}>{t("profile.title")}</h2>
          <p style={styles.heroText}>{t("profile.heroText")}</p>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.avatarSection}>
          {((localPreview || resolvedPreview) && !imageBroken) ? (
            <img
              key={localPreview || resolvedPreview}
              src={localPreview || resolvedPreview}
              style={styles.avatar}
              alt="profile"
              onError={() => setImageBroken(true)}
            />
          ) : (
            <div style={styles.avatarPlaceholder}>FP</div>
          )}
          <div style={styles.photoControls}>
            <button
              type="button"
              style={styles.uploadBtn}
              onClick={() => fileInputRef.current?.click()}
            >
              {t("profile.changePhoto")}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              onClick={(e) => {
                e.target.value = "";
              }}
              style={{ display: "none" }}
            />
            <div style={styles.photoHint}>
              {selectedPhotoName || "No new photo selected"}
            </div>
            {selectedPhotoName ? (
              <div style={styles.photoSelectedTag}>This photo is selected</div>
            ) : null}
          </div>
        </div>

        <div style={styles.formGrid}>
          <label style={styles.label}>
            {t("profile.name")}
            <input
              style={styles.input}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={t("profile.namePlaceholder")}
            />
          </label>

          <label style={styles.label}>
            {t("profile.mobile")}
            <input
              style={styles.input}
              value={form.mobile}
              onChange={handleMobileChange}
              placeholder={t("profile.mobilePlaceholder")}
              maxLength={10}
            />
          </label>

          <label style={styles.label}>
            {t("profile.email")}
            <input
              style={styles.input}
              value={form.email}
              readOnly
              placeholder={t("profile.emailPlaceholder")}
            />
          </label>

          <label style={styles.label}>
            {t("profile.location")}
            <input
              style={styles.input}
              value={form.location}
              readOnly
              placeholder={t("profile.locationPlaceholder")}
            />
          </label>
        </div>

        {saveSuccess ? <div style={styles.successText}>{saveSuccess}</div> : null}

        <button style={styles.saveBtn} onClick={handleSave}>
          {t("profile.saveChanges")}
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "var(--background)",
    color: "var(--text)",
  },
  hero: {
    margin: "16px",
    padding: "18px",
    borderRadius: "28px",
    background: "linear-gradient(135deg, #218a4d 0%, #3ab96d 100%)",
    color: "white",
    boxShadow: "0 18px 34px rgba(33, 138, 77, 0.2)",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  backBtn: {
    width: "40px",
    height: "40px",
    borderRadius: "14px",
    border: "1px solid rgba(255,255,255,0.2)",
    background: "rgba(255,255,255,0.14)",
    color: "white",
    fontSize: "24px",
    cursor: "pointer",
    padding: 0,
  },
  eyebrow: {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontWeight: "700",
    opacity: 0.85,
  },
  title: {
    margin: "10px 0 6px",
    fontSize: "26px",
  },
  heroText: {
    margin: 0,
    fontSize: "14px",
    lineHeight: 1.6,
    color: "rgba(255,255,255,0.88)",
  },
  card: {
    margin: "16px",
    padding: "18px",
    borderRadius: "22px",
    background: "var(--card)",
    boxShadow: "0 14px 30px rgba(42, 82, 52, 0.08)",
    border: "1px solid var(--app-border)",
  },
  avatarSection: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    marginBottom: "14px",
  },
  photoControls: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    minWidth: 0,
    flex: 1,
  },
  avatar: {
    width: "82px",
    height: "82px",
    borderRadius: "22px",
    objectFit: "cover",
    border: "3px solid var(--success-border)",
  },
  avatarPlaceholder: {
    width: "82px",
    height: "82px",
    borderRadius: "22px",
    display: "grid",
    placeItems: "center",
    background: "var(--surface-soft)",
    border: "1px solid var(--app-border)",
    fontWeight: "800",
    color: "var(--text-secondary)",
  },
  uploadBtn: {
    padding: "10px 12px",
    borderRadius: "12px",
    background: "var(--surface-soft)",
    border: "1px solid var(--muted-border)",
    cursor: "pointer",
    fontWeight: "700",
    color: "var(--text)",
  },
  photoHint: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    lineHeight: 1.4,
    wordBreak: "break-word",
  },
  photoSelectedTag: {
    alignSelf: "flex-start",
    padding: "6px 10px",
    borderRadius: "999px",
    background: "var(--surface-soft)",
    border: "1px solid var(--success-border)",
    color: "var(--success-text)",
    fontSize: "12px",
    fontWeight: "700",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "12px",
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    fontWeight: "700",
    color: "var(--text-secondary)",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "14px",
    border: "1px solid var(--app-border)",
    background: "var(--input)",
    color: "var(--text)",
    fontSize: "14px",
  },
  saveBtn: {
    marginTop: "14px",
    width: "100%",
    padding: "14px",
    borderRadius: "16px",
    border: "none",
    background: "linear-gradient(135deg, #218a4d 0%, #3ab96d 100%)",
    color: "white",
    fontWeight: "800",
    cursor: "pointer",
    fontSize: "16px",
  },
  successText: {
    marginTop: "10px",
    padding: "10px 12px",
    borderRadius: "12px",
    background: "var(--surface-soft)",
    border: "1px solid var(--success-border)",
    color: "var(--success-text)",
    fontWeight: "700",
    fontSize: "13px",
  },
};
