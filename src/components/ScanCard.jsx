import { useState } from "react";

export default function ScanCard({ scan }) {

  const [selectedImage, setSelectedImage] = useState(null);

const images = [
  { src: scan.sideImage || scan.side, label: "Side" },
  { src: scan.neckImage || scan.neck, label: "Neck" },
  { src: scan.backImage || scan.back, label: "Back" },
  { src: scan.legsImage || scan.legs, label: "Legs" },
  { src: scan.underImage || scan.under, label: "Under Belly" }
].filter(img => img.src);

  return (

    <div
      style={{
        border: "1px solid #ddd",
        padding: "12px",
        marginBottom: "12px",
        borderRadius: "10px",
        background: "#fafafa"
      }}
    >

      {/* DATE + TIME FIRST */}
      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "10px",
          fontWeight: "500"
        }}
      >
        <span>
          📅 {new Date(scan.createdAt).toLocaleDateString()}
        </span>

        <span>
          🕒 {new Date(scan.createdAt).toLocaleTimeString()}
        </span>
      </div>


      {images.length > 0 ? (

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "10px"
          }}
        >

          {images.map((img, index) => (

            <div key={index} style={{ textAlign: "center" }}>

              <img
                src={`http://localhost:5000/uploads/${encodeURIComponent(img.src)}`}
                alt={img.label}
                style={{
                  width: "100%",
                  height: "80px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                  cursor: "pointer"
                }}
                onClick={() =>
                  setSelectedImage(
                    `http://localhost:5000/uploads/${encodeURIComponent(img.src)}`
                  )
                }
              />

              <p
                style={{
                  marginTop: "5px",
                  fontWeight: "600",
                  fontSize: "13px"
                }}
              >
                {img.label}
              </p>

            </div>

          ))}

        </div>

      ) : (

        <p>No images available</p>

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
            background: "rgba(0,0,0,0.85)",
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
              borderRadius: "10px",
              boxShadow: "0 0 20px #000"
            }}
          />

        </div>

      )}

    </div>

  );

}