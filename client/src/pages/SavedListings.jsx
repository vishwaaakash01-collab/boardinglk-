import { useEffect, useState } from "react";
import api from "../utils/api";
import ListingCard from "../components/ListingCard";

export default function SavedListings() {
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/saved")
      .then((r) => setSaved(r.data.data.saved))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Saved listings</h1>
      {loading ? (
        <p>Loading…</p>
      ) : saved.length === 0 ? (
        <p className="text-gray-500">You haven't saved any listings yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {saved.map((s) => (
            <ListingCard key={s.id} listing={s.listing} />
          ))}
        </div>
      )}
    </div>
  );
}
