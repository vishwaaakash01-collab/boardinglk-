import { useEffect, useRef, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function ChatWindow({ inquiryId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const bottomRef = useRef(null);

  const load = () => {
    if (!inquiryId) return;
    api
      .get(`/inquiries/${inquiryId}/messages`)
      .then((r) => setMessages(r.data.data.messages))
      .catch(() => {});
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 5000); // polling for real-time feel
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inquiryId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setErr("");
    try {
      await api.post(`/inquiries/${inquiryId}/messages`, { content: text });
      setText("");
      load();
    } catch (e) {
      setErr(
        e.response?.data?.message ||
          "Message could not be sent."
      );
    } finally {
      setSending(false);
    }
  };

  if (!inquiryId)
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        Select a conversation
      </div>
    );

  return (
    <div className="flex flex-col h-full">
      <div className="bg-accent text-yellow-800 text-xs px-4 py-2 border-b flex items-start gap-2">
        <span>⚠️</span>
        <span>
          <b>Safety note:</b> Do not share phone numbers or home addresses
          here. For your protection, exchange contact details only after a
          signed agreement. Such messages are blocked automatically.
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-canvas">
        {messages.length === 0 && (
          <p className="text-center text-gray-400 text-sm mt-8">
            No messages yet — say hello!
          </p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === user.id;
          return (
            <div
              key={m.id}
              className={`flex ${mine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[70%] px-3 py-2 rounded-2xl text-sm ${
                  mine
                    ? "bg-primary text-white rounded-br-sm"
                    : "bg-white border rounded-bl-sm"
                }`}
              >
                {m.content}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      {err && (
        <div className="bg-red-50 border-t border-red-200 px-4 py-3 flex items-start gap-2">
          <span className="text-lg leading-none">🚫</span>
          <div className="text-xs text-red-700">
            <b>Message blocked</b>
            <div className="mt-0.5">{err}</div>
          </div>
          <button
            className="ml-auto text-red-400 text-xs"
            onClick={() => setErr("")}
          >
            ✕
          </button>
        </div>
      )}
      <form onSubmit={send} className="p-3 border-t flex gap-2 bg-white">
        <input
          className="input"
          placeholder="Type a message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn-primary" disabled={sending}>
          Send
        </button>
      </form>
    </div>
  );
}
