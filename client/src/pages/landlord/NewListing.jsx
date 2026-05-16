import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import MapView from "../../components/MapView";
import PhotoUpload from "../../components/PhotoUpload";

const AMENITIES = [
  ["wifiIncluded", "WiFi"],
  ["mealsIncluded", "Meals"],
  ["acAvailable", "AC"],
  ["hotWater", "Hot water"],
  ["parkingAvailable", "Parking"],
  ["attachedBathroom", "Attached bathroom"],
];

export default function NewListing() {
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);
  const [form, setForm] = useState({
    roomType: "SINGLE",
    genderPreference: "ANY",
    advanceMonths: 2,
    maxOccupants: 1,
  });
  const [pin, setPin] = useState(null);
  const [files, setFiles] = useState([]);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/universities").then((r) =>
      setUniversities(r.data.data.universities)
    );
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setError("");
    if (!form.title || !form.description || !form.address || !form.district || !form.city)
      return setError("Please fill all required fields.");
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        latitude: pin?.[0],
        longitude: pin?.[1],
      };
      const { data } = await api.post("/listings", payload);
      const listingId = data.data.listing.id;
      if (files.length) {
        const fd = new FormData();
        files.forEach((f) => fd.append("photos", f));
        await api.post(`/listings/${listingId}/photos`, fd);
      }
      alert(data.data.message);
      navigate("/landlord/listings");
    } catch (e) {
      setError(e.response?.data?.message || "Could not create listing");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Add a new listing</h1>
      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded mb-4">
          {error}
        </div>
      )}

      {preview ? (
        <div className="card p-6 space-y-3">
          <h2 className="font-semibold text-lg">{form.title}</h2>
          <p className="text-sm text-gray-600">{form.description}</p>
          <p className="text-sm">
            {form.address}, {form.city}, {form.district}
          </p>
          <p className="text-primary font-bold">
            Rs. {Number(form.monthlyRent || 0).toLocaleString()}/mo
          </p>
          <div className="flex gap-3">
            <button className="btn-outline" onClick={() => setPreview(false)}>
              Edit
            </button>
            <button className="btn-primary" onClick={submit} disabled={submitting}>
              {submitting ? "Publishing…" : "Confirm & publish"}
            </button>
          </div>
        </div>
      ) : (
        <div className="card p-6 space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1">Title *</label>
            <input className="input" placeholder="e.g. Cozy single room near Peradeniya"
              onChange={(e) => set("title", e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">
              Description *
            </label>
            <textarea className="input" rows="3"
              placeholder="Describe the room, surroundings, rules…"
              onChange={(e) => set("description", e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Address *</label>
              <input className="input" placeholder="e.g. 23 Galaha Road"
                onChange={(e) => set("address", e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">District *</label>
              <input className="input" placeholder="e.g. Kandy"
                onChange={(e) => set("district", e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">City *</label>
              <input className="input" placeholder="e.g. Peradeniya"
                onChange={(e) => set("city", e.target.value)} />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">
              Click the map to place the property pin
            </label>
            <div className="h-64">
              <MapView
                center={[7.0, 80.4]}
                zoom={8}
                picked={pin}
                onPick={(lat, lng) => setPin([lat, lng])}
              />
            </div>
            {pin && (
              <p className="text-xs text-gray-500 mt-1">
                Pin: {pin[0].toFixed(4)}, {pin[1].toFixed(4)}
              </p>
            )}
          </div>

          <select className="input"
            onChange={(e) => set("universityId", e.target.value)}>
            <option value="">Associate a university (optional)</option>
            {universities.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">
                Room type
              </label>
              <select className="input" value={form.roomType}
                onChange={(e) => set("roomType", e.target.value)}>
                <option value="SINGLE">Single</option>
                <option value="SHARED">Shared</option>
                <option value="ANNEX">Annex</option>
                <option value="FULL_HOUSE">Full house</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">
                Gender preference
              </label>
              <select className="input" value={form.genderPreference}
                onChange={(e) => set("genderPreference", e.target.value)}>
                <option value="ANY">Any gender</option>
                <option value="MALE">Male only</option>
                <option value="FEMALE">Female only</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">
                Monthly rent (LKR) *
              </label>
              <input className="input" type="number" placeholder="e.g. 15000"
                onChange={(e) => set("monthlyRent", e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">
                Advance (months)
              </label>
              <input className="input" type="number"
                value={form.advanceMonths}
                onChange={(e) => set("advanceMonths", e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">
                Max occupants
              </label>
              <input className="input" type="number"
                value={form.maxOccupants}
                onChange={(e) => set("maxOccupants", e.target.value)} />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Amenities</label>
            <div className="grid grid-cols-3 gap-2 text-sm">
              {AMENITIES.map(([k, label]) => (
                <label key={k} className="flex items-center gap-1">
                  <input type="checkbox"
                    onChange={(e) => set(k, e.target.checked)} />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Photos</label>
            <PhotoUpload files={files} setFiles={setFiles} />
          </div>

          <button className="btn-primary w-full" onClick={() => setPreview(true)}>
            Preview
          </button>
        </div>
      )}
    </div>
  );
}
