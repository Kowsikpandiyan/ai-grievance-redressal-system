import React, { useEffect, useRef, useState } from "react";
import { api } from "../api";
import i18n from "../i18n";

export default function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [log, setLog] = useState([
    {
      from: "bot",
      text: "Hi 👋 I can help you raise a complaint or track a ticket. Type: track status",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [log, loading, open]);

  const send = async () => {
    const userText = msg.trim();
    if (!userText || loading) return;

    setLog((p) => [...p, { from: "me", text: userText }]);
    setMsg("");
    setLoading(true);

    try {
      const r = await api.post("/chat", { message: userText, lang: i18n.language });
      setLog((p) => [...p, { from: "bot", text: r.data.reply }]);
    } catch {
      setLog((p) => [...p, { from: "bot", text: "Chat service error. Try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const quick = (text) => {
    setOpen(true);
    setMsg(text);
    setTimeout(send, 0);
  };

  return (
    <>
      {/* Floating launcher button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-blue-700 text-white shadow-lg flex items-center justify-center text-2xl hover:bg-blue-800"
        title="Chat"
      >
        💬
      </button>

      {/* Popup window */}
      {open && (
        <div className="fixed bottom-24 right-6 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border overflow-hidden">
          {/* Header */}
          <div className="bg-blue-900 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                🤖
              </div>
              <div className="leading-tight">
                <div className="font-semibold">Smart Assistant</div>
                <div className="text-xs text-white/80">Complaint help & ticket tracking</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/90 hover:text-white text-xl"
              title="Close"
            >
              ✕
            </button>
          </div>

          {/* Quick actions */}
          <div className="px-3 py-2 border-b flex gap-2 flex-wrap bg-gray-50">
            <button onClick={() => quick("raise complaint")} className="text-xs px-3 py-1 rounded bg-blue-600 text-white">
              Raise
            </button>
            <button onClick={() => quick("track status")} className="text-xs px-3 py-1 rounded bg-gray-900 text-white">
              Track
            </button>
            <button onClick={() => quick("department info")} className="text-xs px-3 py-1 rounded bg-gray-200">
              Dept
            </button>
            <button onClick={() => quick("how to use website")} className="text-xs px-3 py-1 rounded bg-gray-200">
              Help
            </button>
          </div>

          {/* Messages */}
          <div className="h-80 overflow-auto px-3 py-3 bg-white">
            {log.map((m, i) => (
              <div key={i} className={`flex my-2 ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm border shadow-sm ${
                    m.from === "me"
                      ? "bg-blue-700 text-white border-blue-700"
                      : "bg-gray-100 text-gray-900 border-gray-200"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex my-2 justify-start">
                <div className="bg-gray-100 border border-gray-200 rounded-2xl px-3 py-2 text-sm text-gray-500">
                  Typing...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t flex gap-2 bg-white">
            <input
              className="border rounded-xl p-2 flex-1 outline-none focus:ring-2 focus:ring-blue-300"
              placeholder="Ask something... / Ticket ID"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
            />
            <button
              className={`w-12 rounded-xl text-white ${loading ? "bg-gray-400" : "bg-blue-700 hover:bg-blue-800"}`}
              onClick={send}
              disabled={loading}
              title="Send"
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}