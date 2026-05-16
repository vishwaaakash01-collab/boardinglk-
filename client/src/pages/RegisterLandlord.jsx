import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function RegisterLandlord() {
  const navigate = useNavigate();
  const [form, setForm] = useState({});
  const [files, setFiles] = useState({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setFile = (k, v) => setFiles((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.fullName || !form.email || !form.password || !form.phone || !form.nicNumber)
      return setError("Please fill all required fields.");
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v != null && fd.append(k, v));
      Object.entries(files).forEach(([k, v]) => v && fd.append(k, v));
      await api.post("/auth/register-landlord", fd);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (done)
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-2xl font-bold">Registration submitted!</h1>
        <p className="text-gray-500 mt-2">Verification pending.</p>
        <button className="btn-primary mt-6" onClick={() => navigate("/login")}>
          Go to login
        </button>
      </div>
    );

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Landlord registration</h1>
      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded mb-4">
          {error}
        </div>
      )}
      <form onSubmit={submit} className="card p-6 space-y-4">
        <input className="input" placeholder="Full name *"
          onChange={(e) => set("fullName", e.target.value)} />
        <input className="input" type="email" placeholder="Email *"
          onChange={(e) => set("email", e.target.value)} />
        <input className="input" type="password" placeholder="Password *"
          onChange={(e) => set("password", e.target.value)} />
        <input className="input" placeholder="Phone *"
          onChange={(e) => set("phone", e.target.value)} />
        <input className="input" placeholder="NIC number *"
          onChange={(e) => set("nicNumber", e.target.value)} />
        <div>
          <label className="text-sm font-medium">NIC front photo</label>
          <input type="file" accept="image/*"
            onChange={(e) => setFile("nicFrontPhoto", e.target.files[0])} />
        </div>
        <div>
          <label className="text-sm font-medium">NIC back photo</label>
          <input type="file" accept="image/*"
            onChange={(e) => setFile("nicBackPhoto", e.target.files[0])} />
        </div>
        <div>
          <label className="text-sm font-medium">Selfie</label>
          <input type="file" accept="image/*"
            onChange={(e) => setFile("selfiePhoto", e.target.files[0])} />
        </div>
        <button className="btn-primary w-full" disabled={submitting}>
          {submitting ? "Submitting…" : "Register"}
        </button>
      </form>
    </div>
  );
}
