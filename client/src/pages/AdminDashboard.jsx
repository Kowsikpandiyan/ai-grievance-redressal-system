import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [deptName, setDeptName] = useState("");

  const load = async () => {
    const r = await api.get("/dashboard/stats");
    setStats(r.data);
  };

  const createDept = async () => {
    if (!deptName.trim()) return;
    await api.post("/departments", { name: deptName });
    setDeptName("");
    load();
  };

  useEffect(() => {
    load();
  }, []);

  if (!stats) return null;

  return (
    <div className="bg-white p-4 rounded border">
      <div className="font-semibold mb-2 text-lg">Admin Dashboard</div>

      {/* --- Colored Stats Grid --- */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="bg-white p-4 rounded shadow text-center">
          Total<br />
          <b>{stats.total}</b>
        </div>

        <div className="bg-yellow-100 p-4 rounded shadow text-center">
          Pending<br />
          <b>{stats.pending}</b>
        </div>

        <div className="bg-blue-100 p-4 rounded shadow text-center">
          In Progress<br />
          <b>{stats.inProgress}</b>
        </div>

        <div className="bg-green-100 p-4 rounded shadow text-center">
          Resolved<br />
          <b>{stats.resolved}</b>
        </div>
      </div>

      {/* Priority Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-red-100 p-4 rounded shadow text-center">
          High Priority<br />
          <b>{stats.high}</b>
        </div>

        <div className="bg-yellow-200 p-4 rounded shadow text-center">
          Medium Priority<br />
          <b>{stats.medium}</b>
        </div>

        <div className="bg-green-200 p-4 rounded shadow text-center">
          Low Priority<br />
          <b>{stats.low}</b>
        </div>
      </div>

      {/* Create Department */}
      <div className="mt-4">
        <div className="font-semibold mb-2">Create Department</div>
        <div className="flex gap-2">
          <input
            className="border rounded p-2 flex-1"
            value={deptName}
            onChange={(e) => setDeptName(e.target.value)}
            placeholder="e.g., Water Department"
          />
          <button className="bg-black text-white px-4 rounded" onClick={createDept}>
            Create
          </button>
        </div>

        <div className="text-xs text-gray-600 mt-2">
          Create these 6:  
          Road Department, Water Department, Electricity (EB), Sanitation, Streetlight, Drainage
        </div>
      </div>

      {/* Department Stats */}
      <div className="mt-6">
        <div className="font-semibold mb-2">Department Stats</div>
        <div className="space-y-2">
          {stats.deptStats.map((d, i) => (
            <div key={i} className="border rounded p-2 flex justify-between">
              <span>{d.department}</span>
              <b>{d.count}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}