import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../utils/api";
import { formatLKR, roomTypeLabel } from "../../utils/formatters";

export default function ManageListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get("/listings", { params: { mine: "true", pageSize: 100 } })
      .then((r) => setListings(r.data.data.listings))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const update = async (id, data) => {
    await api.put(`/listings/${id}`, data);
    load();
  };

  const deactivate = async (id) => {
    if (!confirm("Deactivate this listing?")) return;
    await api.delete(`/listings/${id}`);
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My listings</h1>
        <Link to="/landlord/listings/new" className="btn-primary">
          + Add new
        </Link>
      </div>

      {loading ? (
        <p>Loading…</p>
      ) : listings.length === 0 ? (
        <p className="text-gray-500">No listings yet.</p>
      ) : (
        <div className="space-y-3">
          {listings.map((l) => (
            <div
              key={l.id}
              className="card p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="font-semibold">{l.title}</div>
                <div className="text-sm text-gray-500">
                  {roomTypeLabel(l.roomType)} · {formatLKR(l.monthlyRent)}/mo ·{" "}
                  {l.city}
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded mt-1 inline-block ${
                    l.listingStatus === "ACTIVE"
                      ? "bg-secondary/15 text-secondary"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {l.listingStatus}
                </span>
                {l.isPaid && (
                  <span className="text-xs ml-2 text-yellow-600">
                    Rs.500/mo fee
                  </span>
                )}
              </div>
              <div className="flex gap-2 text-sm">
                {l.listingStatus !== "FILLED" && (
                  <button
                    className="btn-outline py-1.5"
                    onClick={() => update(l.id, { listingStatus: "FILLED" })}
                  >
                    Mark filled
                  </button>
                )}
                {l.listingStatus !== "ACTIVE" && (
                  <button
                    className="btn-secondary py-1.5"
                    onClick={() => update(l.id, { listingStatus: "ACTIVE" })}
                  >
                    Reactivate
                  </button>
                )}
                {l.listingStatus === "ACTIVE" && (
                  <button
                    className="text-red-600 px-3"
                    onClick={() => deactivate(l.id)}
                  >
                    Deactivate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
