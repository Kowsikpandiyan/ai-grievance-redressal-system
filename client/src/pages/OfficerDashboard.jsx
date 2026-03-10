import React, { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api";

// Map
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

// ✅ base URL for uploaded images
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ✅ Emoji marker icon (📍) with status color
const emojiIcon = (status) => {
  let color = "#ef4444"; // Pending = red

  if (status === "Resolved") color = "#16a34a"; // green
  else if (status === "In Progress") color = "#eab308"; // yellow
  else if (status === "Escalated") color = "#9333ea"; // purple

  return L.divIcon({
    className: "",
    html: `
      <div style="
        font-size: 28px;
        transform: translate(-50%, -50%);
        color: ${color};
        text-shadow: 0 1px 2px rgba(0,0,0,0.25);
      ">
        📍
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
};

export default function OfficerDashboard() {
  const [list, setList] = useState([]);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [showAll, setShowAll] = useState(true); // ✅ demo mode ON by default

  const mapRef = useRef(null);

  const load = async () => {
    const r = await api.get("/complaints", {
      params: { status, priority, all: showAll ? "1" : "0" }
    });
    setList(r.data);
  };

  const update = async (id, newStatus) => {
    const remark = prompt("Remark (optional):") || "";
    await api.patch(`/complaints/${id}/status`, { status: newStatus, remark });
    load();
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, priority, showAll]);

  // ✅ Markers only for complaints with lat/lng
  const markers = useMemo(() => {
    return list
      .filter((c) => c?.geo?.lat != null && c?.geo?.lng != null)
      .map((c) => ({
        id: c._id,
        ticketId: c.ticketId,
        text: c.originalText,
        status: c.status,
        priority: c.priority,
        category: c.category,
        locationText: c.locationText || "",
        imageUrl: c.imageUrl || "",
        lat: Number(c.geo.lat),
        lng: Number(c.geo.lng)
      }));
  }, [list]);

  // ✅ Default map center
  const defaultCenter = useMemo(() => {
    if (markers.length > 0) return [markers[0].lat, markers[0].lng];
    return [20.5937, 78.9629];
  }, [markers]);

  const focusOn = (lat, lng) => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo([lat, lng], 16, { duration: 0.8 });
  };

  return (
    <div className="bg-white p-4 rounded border">
      <div className="font-semibold mb-2">Officer Dashboard</div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-3 items-center">
        <select className="border p-2 rounded" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Status</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Resolved</option>
          <option>Escalated</option>
        </select>

        <select className="border p-2 rounded" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All Priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        {/* ✅ Demo mode toggle */}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showAll}
            onChange={(e) => setShowAll(e.target.checked)}
          />
          Show All Complaints (Demo Mode)
        </label>
      </div>

      {/* Layout: list + map */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT: Complaints list */}
        <div className="space-y-2">
          {list.map((c) => {
            const hasGeo = c?.geo?.lat != null && c?.geo?.lng != null;
            const hasPhoto = !!c.imageUrl;

            return (
              <div key={c._id} className="border rounded p-2">
                <div className="font-mono text-sm">{c.ticketId}</div>
                <div className="text-sm">{c.originalText}</div>

                <div className="text-sm mt-1">
                  Status: <b>{c.status}</b> | Priority: <b>{c.priority}</b> | Category: <b>{c.category}</b>
                </div>

                <div className="text-sm mt-1">
                  Location:{" "}
                  <b>{c.locationText?.trim() ? c.locationText : "Not provided"}</b>{" "}
                  {hasGeo ? (
                    <span className="text-xs text-gray-500">
                      ({Number(c.geo.lat).toFixed(5)}, {Number(c.geo.lng).toFixed(5)})
                    </span>
                  ) : (
                    <span className="text-xs text-gray-500">(GPS not available)</span>
                  )}
                </div>

                <div className="text-sm mt-1">
                  Photo:{" "}
                  {hasPhoto ? (
                    <a
                      className="text-blue-600 underline"
                      href={`${API_BASE}${c.imageUrl}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Photo
                    </a>
                  ) : (
                    <span className="text-gray-500">No photo</span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-2">
                  <button
                    className="bg-yellow-500 text-white px-3 py-1 rounded"
                    onClick={() => update(c._id, "In Progress")}
                  >
                    In Progress
                  </button>

                  <button
                    className="bg-green-600 text-white px-3 py-1 rounded"
                    onClick={() => update(c._id, "Resolved")}
                  >
                    Resolved
                  </button>

                  <button
                    className={`px-3 py-1 rounded border ${
                      hasGeo ? "bg-blue-600 text-white border-blue-600" : "bg-gray-200 text-gray-500 border-gray-300"
                    }`}
                    disabled={!hasGeo}
                    onClick={() => focusOn(Number(c.geo.lat), Number(c.geo.lng))}
                    title={hasGeo ? "Zoom to this complaint on map" : "No coordinates found"}
                  >
                    View on Map
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT: Live Map */}
        <div className="border rounded overflow-hidden">
          <div className="p-2 border-b text-sm font-semibold flex items-center justify-between">
            <span>Live Complaint Map</span>
            <span className="text-xs text-gray-500">Markers shown only if coordinates available</span>
          </div>

          <div className="h-[520px]">
            <MapContainer
              center={defaultCenter}
              zoom={markers.length > 0 ? 12 : 5}
              style={{ height: "100%", width: "100%" }}
              whenCreated={(map) => (mapRef.current = map)}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {markers.map((m) => (
                <Marker
                  key={m.id}
                  position={[m.lat, m.lng]}
                  icon={emojiIcon(m.status)}
                >
                  <Popup>
                    <div className="text-sm">
                      <div className="font-mono">{m.ticketId}</div>
                      <div className="mt-1">{m.text}</div>

                      <div className="mt-1">
                        Status: <b>{m.status}</b> | Priority: <b>{m.priority}</b>
                      </div>

                      <div>
                        Category: <b>{m.category}</b>
                      </div>

                      <div className="mt-1">
                        Location: <b>{m.locationText || "—"}</b>
                      </div>

                      <div className="mt-1">
                        Photo:{" "}
                        {m.imageUrl ? (
                          <a
                            className="text-blue-600 underline"
                            href={`${API_BASE}${m.imageUrl}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View Photo
                          </a>
                        ) : (
                          <span className="text-gray-500">No photo</span>
                        )}
                      </div>

                      <button
                        style={{ marginTop: 8, padding: "6px 10px", borderRadius: 6 }}
                        onClick={() => focusOn(m.lat, m.lng)}
                      >
                        Focus
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}