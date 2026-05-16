import { useEffect, useState } from "react";
import api from "../utils/api";

const ROOM_TYPES = ["SINGLE", "SHARED", "ANNEX", "FULL_HOUSE"];
const AMENITIES = [
  ["wifi", "WiFi"],
  ["meals", "Meals"],
  ["ac", "AC"],
  ["hotwater", "Hot water"],
  ["parking", "Parking"],
  ["bathroom", "Attached bathroom"],
];

export default function SearchFilters({ filters, setFilters }) {
  const [universities, setUniversities] = useState([]);
  const [mode, setMode] = useState(
    filters.universityId ? "university" : "area"
  );

  useEffect(() => {
    api.get("/universities").then((r) =>
      setUniversities(r.data.data.universities)
    );
  }, []);

  const set = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));

  const toggleRoom = (rt) =>
    set({ roomType: filters.roomType === rt ? "" : rt });

  const toggleAmenity = (a) => {
    const list = (filters.amenities ? filters.amenities.split(",") : []).filter(
      Boolean
    );
    const next = list.includes(a)
      ? list.filter((x) => x !== a)
      : [...list, a];
    set({ amenities: next.join(",") });
  };

  return (
    <div className="card p-5 space-y-5 text-sm">
      <div>
        <div className="flex rounded-lg overflow-hidden border border-primary">
          <button
            className={`flex-1 py-2 ${
              mode === "university"
                ? "bg-primary text-white"
                : "text-primary"
            }`}
            onClick={() => {
              setMode("university");
              set({ district: "", city: "" });
            }}
          >
            Near a university
          </button>
          <button
            className={`flex-1 py-2 ${
              mode === "area" ? "bg-primary text-white" : "text-primary"
            }`}
            onClick={() => {
              setMode("area");
              set({ universityId: "", radius: "" });
            }}
          >
            By area
          </button>
        </div>
      </div>

      {mode === "university" ? (
        <div className="space-y-3">
          <div>
            <label className="font-semibold block mb-1">University</label>
            <select
              className="input"
              value={filters.universityId || ""}
              onChange={(e) => set({ universityId: e.target.value })}
            >
              <option value="">Select university</option>
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.city})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold block mb-1">Radius</label>
            <select
              className="input"
              value={filters.radius || ""}
              onChange={(e) => set({ radius: e.target.value })}
            >
              <option value="">Any distance</option>
              <option value="0.5">Within 500 m</option>
              <option value="1">Within 1 km</option>
              <option value="2">Within 2 km</option>
              <option value="5">Within 5 km</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="font-semibold block mb-1">District</label>
            <input
              className="input"
              placeholder="e.g. Kandy"
              value={filters.district || ""}
              onChange={(e) => set({ district: e.target.value })}
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">City</label>
            <input
              className="input"
              placeholder="e.g. Peradeniya"
              value={filters.city || ""}
              onChange={(e) => set({ city: e.target.value })}
            />
          </div>
        </div>
      )}

      <div>
        <label className="font-semibold block mb-1">
          Max rent: Rs. {Number(filters.maxRent || 50000).toLocaleString()}
        </label>
        <input
          type="range"
          min="3000"
          max="50000"
          step="1000"
          className="w-full accent-primary"
          value={filters.maxRent || 50000}
          onChange={(e) => set({ maxRent: e.target.value })}
        />
      </div>

      <div>
        <label className="font-semibold block mb-1">Room type</label>
        <div className="flex flex-wrap gap-2">
          {ROOM_TYPES.map((rt) => (
            <button
              key={rt}
              onClick={() => toggleRoom(rt)}
              className={`px-2.5 py-1 rounded border text-xs ${
                filters.roomType === rt
                  ? "bg-primary text-white border-primary"
                  : "border-gray-300"
              }`}
            >
              {rt.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="font-semibold block mb-1">Gender preference</label>
        <div className="flex gap-3">
          {["ANY", "MALE", "FEMALE"].map((g) => (
            <label key={g} className="flex items-center gap-1">
              <input
                type="radio"
                name="gender"
                checked={(filters.genderPreference || "ANY") === g}
                onChange={() => set({ genderPreference: g })}
              />
              {g}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="font-semibold block mb-1">Amenities</label>
        <div className="grid grid-cols-2 gap-1">
          {AMENITIES.map(([key, label]) => (
            <label key={key} className="flex items-center gap-1">
              <input
                type="checkbox"
                checked={(filters.amenities || "").split(",").includes(key)}
                onChange={() => toggleAmenity(key)}
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="font-semibold block mb-1">Sort by</label>
        <select
          className="input"
          value={filters.sort || "newest"}
          onChange={(e) => set({ sort: e.target.value })}
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="distance">Distance to campus</option>
          <option value="rating">Rating</option>
        </select>
      </div>
    </div>
  );
}
