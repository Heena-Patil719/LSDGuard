import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// 🎯 Color based on LSD severity
const getColor = (infected, total) => {
  const ratio = infected / total;

  if (ratio > 0.5) return "red";
  if (ratio > 0.2) return "orange";
  return "green";
};

// 📍 Marker icon
const createIcon = (color) =>
  new L.Icon({
    iconUrl: `https://maps.google.com/mapfiles/ms/icons/${color}-dot.png`,
    iconSize: [30, 30],
  });

// 📏 Distance calculation (Haversine Formula)
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // km

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function OutbreakPage() {
  const [users, setUsers] = useState([]);
  const [myLocation, setMyLocation] = useState(null);
  const navigate = useNavigate();

  // 📍 Get current user location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        console.error("Location error:", err);
      }
    );
  }, []);

  // 📡 Fetch all farmers
  useEffect(() => {
    fetch("http://localhost:5000/outbreak-data")
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .catch((err) => console.error(err));
  }, []);

  if (!myLocation) {
    return (
      <div style={styles.loading}>
        📍 Getting your location...
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* 🔙 Back Button */}
      <button style={styles.backBtn} onClick={() => navigate(-1)}>
        ⬅ Back
      </button>

      <MapContainer
        center={[myLocation.lat, myLocation.lng]}
        zoom={7}
        style={styles.map}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* 🔵 Current User */}
        <Marker position={[myLocation.lat, myLocation.lng]}>
          <Popup>📍 You are here</Popup>
        </Marker>

        {/* 🔴 Farmers */}
        {users.map((user) => {
          if (!user.lat || !user.lng) return null;

          const infected = user.lsdCows || 0;
          const total = user.totalCows || 1;

          const color = getColor(infected, total);

          const distance = getDistance(
            myLocation.lat,
            myLocation.lng,
            user.lat,
            user.lng
          ).toFixed(2);

          return (
            <Marker
              key={user._id}
              position={[user.lat, user.lng]}
              icon={createIcon(color)}
            >
              <Popup>
                <b>{user.name}</b><br />
                🐄 Total: {total} <br />
                🦠 Infected: {infected} <br />
                📏 Distance: {distance} km
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

// 🎨 Simple styles
const styles = {
  container: {
    height: "100vh",
    width: "100%",
    position: "relative",
  },
  map: {
    height: "100%",
    width: "100%",
  },
  loading: {
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
  },
  backBtn: {
    position: "absolute",
    top: "15px",
    left: "15px",
    zIndex: 1000,
    padding: "10px 14px",
    borderRadius: "10px",
    border: "none",
    background: "#166534",
    color: "white",
    fontWeight: "600",
    cursor: "pointer",
  },
};