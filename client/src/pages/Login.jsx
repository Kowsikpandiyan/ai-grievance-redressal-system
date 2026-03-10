import React, { useState } from "react";
import { api, setToken } from "../api";
import { useNavigate, Link } from "react-router-dom";
import bg from "../assets/bg-tech.png";

export default function Login({ setUser }) {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const login = async () => {
    setErr("");
    try {
      const r = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", r.data.token);
      localStorage.setItem("user", JSON.stringify(r.data.user));
      setToken(r.data.token);
      setUser(r.data.user);
      nav("/");
    } catch (e) {
      setErr(
        e?.response?.data?.message ||
          "Login failed. Check backend running + credentials."
      );
    }
  };

  return (
    <div
      className="w-full min-h-[calc(100vh-64px)] flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <div className="bg-white/90 backdrop-blur-sm p-8 rounded-xl shadow-2xl w-[420px]">
        <h2 className="font-semibold mb-4 text-xl text-center text-gray-800">
          Login
        </h2>

        {err && (
          <div className="mb-3 p-2 rounded bg-red-100 border text-red-700 text-sm">
            {err}
          </div>
        )}

        <input
          className="border w-full p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="border w-full p-2 rounded-md mt-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* 🔵 Blue Gradient Button */}
        <button
          className="w-full mt-4 py-2.5 rounded-lg text-white font-medium 
                     bg-gradient-to-r from-blue-600 to-blue-500 
                     hover:from-blue-700 hover:to-blue-600 
                     transition-all duration-300 shadow-md"
          onClick={login}
        >
          Login
        </button>

        <div className="text-sm text-gray-600 mt-4 text-center">
          New user?{" "}
          <Link
            className="text-blue-600 hover:text-blue-800 font-medium underline"
            to="/register"
          >
            Go to Register
          </Link>
        </div>
      </div>
    </div>
  );
}