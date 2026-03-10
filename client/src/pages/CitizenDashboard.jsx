import React, { useEffect, useState } from "react";
import { api } from "../api";
import ComplaintForm from "../components/ComplaintForm";
import TrackTicket from "../components/TrackTicket";
import Chatbot from "../components/FloatingChatbot";

export default function CitizenDashboard() {
  const [my, setMy] = useState([]);

  const load = async () => {
    const r = await api.get("/complaints/my");
    setMy(r.data);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">

      {/* ====================== Raise Complaint ====================== */}
      <div id="raise" className="bg-white p-4 rounded border">
        <h2 className="font-semibold mb-2">Raise Complaint</h2>

        <ComplaintForm onCreated={load} />
      </div>

      {/* ====================== My Complaints ====================== */}
      <div id="my" className="bg-white p-4 rounded border">
        <h2 className="font-semibold mb-2">My Complaints</h2>

        <table className="w-full border">
          <thead className="bg-blue-100">
            <tr>
              <th className="border p-2">Ticket ID</th>
              <th className="border p-2">Category</th>
              <th className="border p-2">Priority</th>
              <th className="border p-2">Status</th>
            </tr>
          </thead>

          <tbody>
            {my.map((c) => (
              <tr key={c._id} className="text-center">
                <td className="border p-2 font-mono">{c.ticketId}</td>
                <td className="border p-2">{c.category}</td>

                {/* Priority Badge */}
                <td className="border p-2">
                  <span
                    className={`px-2 py-1 rounded text-white ${
                      c.priority === "High"
                        ? "bg-red-600"
                        : c.priority === "Medium"
                        ? "bg-yellow-500"
                        : "bg-green-600"
                    }`}
                  >
                    {c.priority}
                  </span>
                </td>

                {/* Status Badge */}
                <td className="border p-2">
                  <span
                    className={`px-2 py-1 rounded text-white ${
                      c.status === "Pending"
                        ? "bg-gray-600"
                        : c.status === "In Progress"
                        ? "bg-blue-600"
                        : "bg-green-700"
                    }`}
                  >
                    {c.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ====================== Track Ticket ====================== */}
      <div id="track" className="bg-white p-4 rounded border">
        <h2 className="font-semibold mb-2">Track Ticket</h2>

        <TrackTicket />
      </div>

      {/* ====================== Chatbot ====================== */}
      <div id="chatbot" className="bg-white p-4 rounded border">
        <h2 className="font-semibold mb-2">Chatbot</h2>

        <Chatbot />
      </div>

    </div>
  );
}