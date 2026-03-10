import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { setToken } from "./api";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import FloatingChatbot from "./components/FloatingChatbot";

import Login from "./pages/Login";
import Register from "./pages/Register";
import CitizenDashboard from "./pages/CitizenDashboard";
import OfficerDashboard from "./pages/OfficerDashboard";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  const [user, setUser] = useState(null);

  // Load saved token + user on page refresh
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Logout function
  const onLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar always visible */}
      <Navbar user={user} onLogout={onLogout} />

      {!user ? (
        // =====================================
        // USER NOT LOGGED IN (FULL WIDTH AUTH)
        // =====================================
        <Routes>
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      ) : (
        // =====================================
        // USER LOGGED IN
        // =====================================
        <div className="flex">
          {/* Sidebar only visible after login */}
          <Sidebar role={user.role} />

          <div className="flex-1 p-6">
            <Routes>
              <Route
                path="/"
                element={
                  user.role === "citizen" ? (
                    <CitizenDashboard />
                  ) : user.role === "officer" ? (
                    <OfficerDashboard />
                  ) : (
                    <AdminDashboard />
                  )
                }
              />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </div>
      )}

      {/* Floating Chatbot always visible */}
      <FloatingChatbot />
    </div>
  );
}