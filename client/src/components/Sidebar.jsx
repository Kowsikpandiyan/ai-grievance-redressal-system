import React from "react";

export default function Sidebar({ role }) {
  const go = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="w-56 bg-blue-900 text-white min-h-screen p-4">
      <div className="font-bold text-lg mb-6">🏛️ Smart Grievance</div>

      {role === "citizen" && (
        <ul className="space-y-3">
          <li onClick={() => go("raise")} className="hover:bg-blue-800 p-2 rounded cursor-pointer">
            Raise Complaint
          </li>
          <li onClick={() => go("my")} className="hover:bg-blue-800 p-2 rounded cursor-pointer">
            My Complaints
          </li>
          <li onClick={() => go("track")} className="hover:bg-blue-800 p-2 rounded cursor-pointer">
            Track Ticket
          </li>
          <li onClick={() => go("chatbot")} className="hover:bg-blue-800 p-2 rounded cursor-pointer">
            Chatbot
          </li>
        </ul>
      )}

      {role === "officer" && (
        <ul className="space-y-3">
          <li className="hover:bg-blue-800 p-2 rounded cursor-pointer">Department Complaints</li>
        </ul>
      )}

      {role === "admin" && (
        <ul className="space-y-3">
          <li className="hover:bg-blue-800 p-2 rounded cursor-pointer">Dashboard</li>
          <li className="hover:bg-blue-800 p-2 rounded cursor-pointer">Departments</li>
          <li className="hover:bg-blue-800 p-2 rounded cursor-pointer">Analytics</li>
        </ul>
      )}
    </div>
  );
}