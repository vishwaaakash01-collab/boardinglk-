import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState([]);
  const [saved, setSaved] = useState([]);
  const [alert, setAlert] = useState({ email: user?.email || "" });
  const [alertSaved, setAlertSaved] = useState(false);

  useEffect(() => {
    api.get("/inquiries").then((r) => setInquiries(r.data.data.inquiries));
    api.get("/saved").then((r) => setSaved(r.data.data.saved));
  }, []);

  const profileComplete =
    user?.status === "VERIFIED" ? 100 : user?.status === "PENDING" ? 60 : 30;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">
        Hi {user?.fullName?.split(" ")[0]} 👋
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Account status:{" "}
        <span className="font-semibold">{user?.status}</span>
      </p>

      <div className="grid md:grid-cols-3 gap-5">
        <div className="card p-5">
          <h2 className="font-semibold mb-3">Profile completion</h2>
          <div className="w-full bg-gray-200 rounded h-3">
            <div
              className="bg-secondary h-3 rounded"
              style={{ width: `${profileComplete}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {profileComplete}% complete
          </p>
          <Link to="/profile" className="text-primary text-sm font-semibold">
            Edit profile →
          </Link>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-3">Recent inquiries</h2>
          {inquiries.length === 0 && (
            <p className="text-sm text-gray-400">No inquiries yet.</p>
          )}
          <ul className="text-sm space-y-2">
            {inquiries.slice(0, 4).map((i) => (
              <li key={i.id} className="flex justify-between">
                <span className="truncate">{i.listing?.title}</span>
                <Link to="/messages" className="text-primary">
                  open
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-3">Saved listings</h2>
          <p className="text-2xl font-bold text-primary">{saved.length}</p>
          <Link to="/saved" className="text-primary text-sm font-semibold">
            View saved →
          </Link>
        </div>
      </div>

      <div className="card p-5 mt-5">
        <h2 className="font-semibold mb-3">Set a vacancy alert</h2>
        {alertSaved ? (
          <p className="text-sm text-secondary">
            Alert saved — we'll email you when matching listings appear.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3 items-end">
            <input
              className="input max-w-xs"
              placeholder="City / district"
              onChange={(e) =>
                setAlert((a) => ({ ...a, city: e.target.value }))
              }
            />
            <input
              className="input max-w-xs"
              type="number"
              placeholder="Max rent"
              onChange={(e) =>
                setAlert((a) => ({ ...a, maxRent: e.target.value }))
              }
            />
            <button
              className="btn-secondary"
              onClick={() => setAlertSaved(true)}
            >
              Save alert
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
