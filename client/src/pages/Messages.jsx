import { useEffect, useState } from "react";
import api from "../utils/api";
import ChatWindow from "../components/ChatWindow";

export default function Messages() {
  const [inquiries, setInquiries] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => {
    api.get("/inquiries").then((r) => {
      setInquiries(r.data.data.inquiries);
      if (r.data.data.inquiries[0]) setActive(r.data.data.inquiries[0].id);
    });
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Messages</h1>
      <div className="card grid grid-cols-1 md:grid-cols-3 h-[70vh] overflow-hidden">
        <div className="border-r overflow-y-auto">
          {inquiries.length === 0 && (
            <p className="p-4 text-sm text-gray-400">No conversations yet.</p>
          )}
          {inquiries.map((i) => (
            <button
              key={i.id}
              onClick={() => setActive(i.id)}
              className={`w-full text-left p-4 border-b hover:bg-canvas ${
                active === i.id ? "bg-accent/50" : ""
              }`}
            >
              <div className="font-medium text-sm truncate">
                {i.listing?.title}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {i.boarder?.fullName
                  ? `with ${i.boarder.fullName}`
                  : i.listing?.city}
              </div>
              {i.messages?.[0] && (
                <div className="text-xs text-gray-400 truncate mt-1">
                  {i.messages[0].content}
                </div>
              )}
            </button>
          ))}
        </div>
        <div className="md:col-span-2 flex flex-col">
          <ChatWindow inquiryId={active} />
        </div>
      </div>
    </div>
  );
}
