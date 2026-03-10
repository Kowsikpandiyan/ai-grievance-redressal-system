import React from "react";
import { useTranslation } from "react-i18next";
import i18n from "../i18n";
import { Link, useLocation } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  const { t } = useTranslation();
  const loc = useLocation();

  return (
    <div className="bg-white border-b">
      {/* GOVT HEADER STRIP */}
      <div className="bg-blue-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center text-xl">
              🏛️
            </div>
            <div className="leading-tight">
              <div className="font-bold text-lg">Smart Grievance Redressal Portal</div>
              <div className="text-xs text-white/80">
                Government Services • Citizen Support • Faster Resolution
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
  className="border border-white/25 bg-white text-blue-900 rounded px-2 py-1 text-sm"
  value={i18n.language}
  onChange={(e) => i18n.changeLanguage(e.target.value)}
>
  <option value="en" className="text-black">English</option>
  <option value="ta" className="text-black">தமிழ்</option>
  <option value="te" className="text-black">తెలుగు</option>
</select>

            {user ? (
              <>
                <span className="text-sm text-white/90">
                  {user.name} ({user.role})
                </span>
                <button
                  className="bg-black text-white px-3 py-1 rounded"
                  onClick={onLogout}
                >
                  {t("logout")}
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  className={`px-3 py-1 rounded border border-white/25 ${
                    loc.pathname === "/login" ? "bg-white text-blue-900" : "bg-white/10 text-white"
                  }`}
                >
                  {t("login")}
                </Link>
                <Link
                  to="/register"
                  className={`px-3 py-1 rounded border border-white/25 ${
                    loc.pathname === "/register" ? "bg-white text-blue-900" : "bg-white/10 text-white"
                  }`}
                >
                  {t("register")}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECOND SMALL STRIP */}
      <div className="bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 py-2 text-xs text-gray-600">
          Home / Grievance Portal / {user ? user.role.toUpperCase() : "AUTH"}
        </div>
      </div>
    </div>
  );
}