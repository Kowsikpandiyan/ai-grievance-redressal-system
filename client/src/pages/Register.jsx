import React, { useState } from "react";
import { api } from "../api";
import { useNavigate, Link } from "react-router-dom";
import bg from "../assets/bg-tech.png";

export default function Register() {
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("citizen");
  const [err, setErr] = useState("");

  const reg = async () => {
    setErr("");
    try {
      await api.post("/auth/register", { name, email, password, role });
      nav("/login");
    } catch (e) {
      setErr(e?.response?.data?.message || "Register failed");
    }
  };

  return (
    <div
      className="w-full min-h-[calc(100vh-64px)] flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <div className="bg-white/90 backdrop-blur-sm p-8 rounded-xl shadow-2xl w-[420px]">
        <h2 className="font-semibold mb-4 text-xl text-center">Register</h2>

        {err && (
          <div className="mb-3 p-2 rounded bg-red-100 border text-red-700 text-sm">
            {err}
          </div>
        )}

        <input
          className="border w-full p-2 rounded"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="border w-full p-2 rounded mt-3"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="border w-full p-2 rounded mt-3"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <select
          className="border w-full p-2 rounded mt-3"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="citizen">Citizen</option>
          <option value="admin">Admin</option>
          <option value="officer">Officer</option>
        </select>

        <button
          className="bg-blue-600 text-white px-4 py-2 rounded mt-4 w-full"
          onClick={reg}
        >
          Register
        </button>

        <div className="text-sm text-gray-600 mt-4 text-center">
          Already have account?{" "}
          <Link className="underline" to="/login">
            Go to Login
          </Link>
        </div>
      </div>
    </div>
  );
}