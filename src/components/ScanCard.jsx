import { useState } from "react";

const getScanImageSrc = (src) => {
  if (!src) {
    return "";
  }

  if (src.startsWith("http://") || src.startsWith("https://")) {
    return src;
  }

  return `http://localhost:3000/uploads/${encodeURIComponent(src)}`;
};

export default function ScanCard({ scan, onDelete }) {

  const [selectedImage, setSelectedImage] = useState(null);

  const images = [
    { src: scan.sideImage || scan.side, label: "Side" },
    { src: scan.neckImage || scan.neck, label: "Neck" },
    { src: scan.backImage || scan.back, label: "Back" },
    { src: scan.legsImage || scan.legs, label: "Legs" },
    { src: scan.underImage || scan.under, label: "Under Belly" }
  ].filter(img => img.src);

  const percent =
    typeof scan.lsd_percent === "number"
      ? Math.round(scan.lsd_percent)
      : null;

  return (

    <div
      style={{
        border: "1px solid rgba(255,255,255,0.05)",
        padding: "14px",
        marginBottom: "14px",
        borderRadius: "14px",
        background: "#1e293b",
        color: "white",
        boxShadow: "0 4px 12px rgba(0,0,0,0.25)"
      }}
    >

      {/* DATE + TIME + DELETE */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "12px"
        }}
      >

        <div
          style={{
            display: "flex",
            gap: "20px",
            fontWeight: "500",
            color: "#cbd5f5"
          }}
        >
          <span>
            📅 {new Date(scan.createdAt).toLocaleDateString()}
          </span>

          <span>
            🕒 {new Date(scan.createdAt).toLocaleTimeString()}
          </span>
        </div>

        {/* DELETE BUTTON */}

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(scan._id);
          }}
          style={{
            border: "none",
            background: "#fee2e2",
            color: "#dc2626",
            borderRadius: "8px",
            padding: "6px 10px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: "bold"
          }}
        >
          🗑
        </button>

      </div>

      {(percent !== null || scan.severity) && (
        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "12px",
            flexWrap: "wrap"
          }}
        >
          {percent !== null && (
            <span
              style={{
                background: "#1d4ed8",
                color: "white",
                padding: "6px 10px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: "700"
              }}
            >
              LSD Risk {percent}%
            </span>
          )}

          {scan.severity && (
            <span
              style={{
                background: "#334155",
                color: "#e2e8f0",
                padding: "6px 10px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: "700"
              }}
            >
              {scan.severity}
            </span>
          )}
        </div>
      )}


      {/* IMAGES */}

      {images.length > 0 ? (

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "12px"
          }}
        >

          {images.map((img, index) => (

            <div key={index} style={{ textAlign: "center" }}>

              <img
                src={getScanImageSrc(img.src)}
                alt={img.label}
                style={{
                  width: "100%",
                  height: "80px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  border: "1px solid #334155",
                  cursor: "pointer"
                }}
                onClick={() =>
                  setSelectedImage(getScanImageSrc(img.src))
                }
              />

              <p
                style={{
                  marginTop: "6px",
                  fontWeight: "600",
                  fontSize: "13px",
                  color: "#cbd5e1"
                }}
              >
                {img.label}
              </p>

            </div>

          ))}

        </div>

      ) : (

        <p style={{ color: "#94a3b8" }}>No images available</p>

      )}


      {/* FULL IMAGE VIEWER */}

      {selectedImage && (

        <div
          onClick={() => setSelectedImage(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}
        >

          <img
            src={selectedImage}
            alt="Full Scan"
            style={{
              maxWidth: "90%",
              maxHeight: "90%",
              borderRadius: "12px",
              boxShadow: "0 0 30px rgba(0,0,0,0.8)"
            }}
          />

        </div>

      )}

    </div>

  );

}
