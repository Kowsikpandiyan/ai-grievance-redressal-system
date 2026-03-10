import React, { useState } from "react";
import { api } from "../api";
import { useTranslation } from "react-i18next";

export default function TrackTicket() {
  const { t } = useTranslation();
  const [ticketId, setTicketId] = useState("");
  const [data, setData] = useState(null);

  const track = async () => {
    if (!ticketId.trim()) return;
    const r = await api.get(`/complaints/${ticketId}`);
    setData(r.data);
  };

  return (
    <div className="bg-white p-4 rounded border mt-4">
      <h2 className="font-semibold mb-2">{t("trackTicket")}</h2>

      <div className="flex gap-2">
        <input
          className="border rounded p-2 flex-1"
          placeholder="TKT-XXXXXXXX"
          value={ticketId}
          onChange={(e) => setTicketId(e.target.value.toUpperCase())}
        />
        <button className="bg-black text-white px-4 rounded" onClick={track}>
          {t("submit")}
        </button>
      </div>

      {data && (
        <div className="mt-3 p-3 bg-gray-50 border rounded">
          <div><b>{t("ticketId")}:</b> {data.ticketId}</div>
          <div><b>{t("status")}:</b> {data.status}</div>
          <div><b>{t("priority")}:</b> {data.priority}</div>
          <div><b>{t("category")}:</b> {data.category}</div>
        </div>
      )}
    </div>
  );
}
