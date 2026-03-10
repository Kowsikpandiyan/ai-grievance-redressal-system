import React, { useState } from "react";
import { api } from "../api";
import { useTranslation } from "react-i18next";

export default function ComplaintForm({ onCreated }) {
  const { t } = useTranslation();

  const [text, setText] = useState("");
  const [location, setLocation] = useState(""); // typed location

  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);

  const [photoFile, setPhotoFile] = useState(null);

  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState("");

  // ✅ Convert typed location -> lat/lng using OpenStreetMap (Nominatim)
  const geocodeLocation = async (place) => {
    const q = place.trim();
    if (!q) return { lat: null, lng: null };

    const url =
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q + ", India")}`;

    const res = await fetch(url, { headers: { Accept: "application/json" } });
    const data = await res.json();
    if (!data || data.length === 0) return { lat: null, lng: null };

    return { lat: Number(data[0].lat), lng: Number(data[0].lon) };
  };

  // ✅ Upload image to backend -> returns /uploads/xxxx.jpg
  const uploadPhoto = async () => {
    if (!photoFile) return "";

    const fd = new FormData();
    fd.append("photo", photoFile);

    const r = await api.post("/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    return r.data.url;
  };

  const submit = async () => {
    setMsg("");
    setResult(null);

    if (!text.trim()) {
      setMsg("❌ Please enter complaint text.");
      return;
    }

    // 1) Get coords from typed location if not already
    let finalLat = lat;
    let finalLng = lng;

    if ((finalLat == null || finalLng == null) && location.trim()) {
      setMsg("📍 Finding location on map...");
      try {
        const geo = await geocodeLocation(location);
        finalLat = geo.lat;
        finalLng = geo.lng;
        setLat(finalLat);
        setLng(finalLng);
      } catch {
        // ignore
      }
    }

    // 2) Upload photo (optional)
    let imageUrl = "";
    if (photoFile) {
      setMsg("🖼️ Uploading photo...");
      try {
        imageUrl = await uploadPhoto();
      } catch (e) {
        setMsg("❌ Photo upload failed. Use JPG/PNG/WEBP under 5MB.");
        return;
      }
    }

    // 3) Submit complaint
    setMsg("✅ Submitting complaint...");
    try {
      const r = await api.post("/complaints", {
        text,
        locationText: location,
        lat: finalLat,
        lng: finalLng,
        imageUrl
      });

      setResult(r.data);
      onCreated?.();

      setText("");
      // keep location optional; you can reset:
      // setLocation("");
      setPhotoFile(null);
      setMsg("");
    } catch (e) {
      setMsg(e?.response?.data?.message || "❌ Failed to submit complaint.");
    }
  };

  return (
    <div className="bg-white p-4 rounded border">
      <h2 className="font-semibold mb-2">{t("raiseComplaint")}</h2>

      <textarea
        className="border w-full rounded p-2"
        rows="3"
        placeholder="Type complaint in Tamil/English/Telugu..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <input
        className="border w-full rounded p-2 mt-2"
        placeholder="Location (optional) (Eg: Kovilpatti)"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
      />

      <div className="text-sm mt-2">
        {lat && lng ? (
          <span>
            Map Coords: <b>{lat.toFixed(5)}</b>, <b>{lng.toFixed(5)}</b>
          </span>
        ) : (
          <span className="text-gray-500">Coords will be auto-detected from typed location</span>
        )}
      </div>

      {/* ✅ Photo input */}
      <div className="mt-3">
        <div className="text-sm font-medium">Proof Photo (optional)</div>
        <input
          type="file"
          accept="image/*"
          className="border w-full rounded p-2 mt-1"
          onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
        />
        {photoFile && (
          <div className="text-xs text-gray-600 mt-1">
            Selected: <b>{photoFile.name}</b>
          </div>
        )}
      </div>

      {msg && <div className="text-sm mt-2">{msg}</div>}

      <button className="bg-blue-600 text-white px-4 py-2 rounded mt-3" onClick={submit}>
        {t("submit")}
      </button>

      {result && (
        <div className="mt-3 p-3 bg-gray-50 border rounded">
          <div><b>{t("ticketId")}:</b> {result.ticketId}</div>
          <div><b>{t("category")}:</b> {result.ai.category}</div>
          <div><b>{t("priority")}:</b> {result.ai.priority}</div>

          {result.complaint?.imageUrl ? (
            <div className="mt-2">
              <b>Photo:</b>{" "}
              <a
                className="text-blue-600 underline"
                href={`${import.meta.env.VITE_API_URL || "http://localhost:5000"}${result.complaint.imageUrl}`}
                target="_blank"
                rel="noreferrer"
              >
                View
              </a>
            </div>
          ) : (
            <div className="mt-2 text-sm text-gray-500">No photo uploaded</div>
          )}
        </div>
      )}
    </div>
  );
}