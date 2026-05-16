import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";
import ListingCard from "../components/ListingCard";

export default function Home() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [stats, setStats] = useState({ listings: 0, universities: 0 });
  const [q, setQ] = useState("");

  useEffect(() => {
    api.get("/listings", { params: { pageSize: 6 } }).then((r) => {
      setFeatured(r.data.data.listings);
      setStats((s) => ({ ...s, listings: r.data.data.total }));
    });
    api
      .get("/universities")
      .then((r) =>
        setStats((s) => ({
          ...s,
          universities: r.data.data.universities.length,
        }))
      );
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold">
            Lanka's trusted boarding finder
          </h1>
          <p className="mt-4 text-white/80 max-w-2xl mx-auto">
            Verified boarding houses near every Sri Lankan university. Browse
            freely — register only when you want to contact a landlord.
          </p>

          <div className="mt-8 max-w-xl mx-auto flex gap-2">
            <input
              className="flex-1 rounded-lg px-4 py-3 text-ink"
              placeholder="Search by city or area…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" &&
                navigate(`/search?city=${encodeURIComponent(q)}`)
              }
            />
            <button
              className="btn-secondary"
              onClick={() => navigate(`/search?city=${encodeURIComponent(q)}`)}
            >
              Search
            </button>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <Link to="/search" className="bg-white text-primary font-semibold px-6 py-3 rounded-lg">
              Find a Boarding
            </Link>
            <Link
              to="/register/landlord"
              className="bg-secondary text-white font-semibold px-6 py-3 rounded-lg"
            >
              List Your Boarding
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 -mt-8">
        <div className="card grid grid-cols-3 text-center py-6">
          <div>
            <div className="text-2xl font-bold text-primary">
              {stats.listings}+
            </div>
            <div className="text-sm text-gray-500">Listings</div>
          </div>
          <div className="border-x">
            <div className="text-2xl font-bold text-primary">
              {stats.universities}
            </div>
            <div className="text-sm text-gray-500">Universities</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary">100%</div>
            <div className="text-sm text-gray-500">Verified landlords</div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 py-14 grid md:grid-cols-2 gap-10">
        <div>
          <h2 className="text-xl font-bold mb-4">For boarders</h2>
          <ol className="space-y-3 text-sm text-gray-600 list-decimal list-inside">
            <li>Browse listings near your university or area — no signup needed.</li>
            <li>Register free and verify your ID to unlock contact.</li>
            <li>Message landlords, save favourites, generate an agreement.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-4">For landlords</h2>
          <ol className="space-y-3 text-sm text-gray-600 list-decimal list-inside">
            <li>Register and verify your NIC.</li>
            <li>Post your first listing free with photos and a map pin.</li>
            <li>Receive inquiries from verified boarders only.</li>
          </ol>
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Featured listings</h2>
          <Link to="/search" className="text-primary text-sm font-semibold">
            View all →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featured.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </section>
    </div>
  );
}
