import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchFilters from "../components/SearchFilters";
import ListingCard from "../components/ListingCard";
import MapView from "../components/MapView";
import { useListings } from "../hooks/useListings";

export default function Search() {
  const [sp] = useSearchParams();
  const [filters, setFilters] = useState({
    city: sp.get("city") || "",
    universityId: sp.get("universityId") || "",
    page: 1,
    pageSize: 12,
  });
  const [showMap, setShowMap] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const params = useMemo(() => {
    const p = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== "" && v != null) p[k] = v;
    });
    return p;
  }, [filters]);

  const { listings, total, loading } = useListings(params);

  const markers = listings
    .filter((l) => l.latitude && l.longitude)
    .map((l) => ({
      id: l.id,
      lat: l.latitude,
      lng: l.longitude,
      label: l.title,
      sub: `Rs. ${l.monthlyRent}/mo`,
    }));

  const totalPages = Math.ceil(total / filters.pageSize);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">
          {loading ? "Searching…" : `${total} boarding listings`}
        </h1>
        <div className="flex gap-2">
          <button
            className="btn-outline text-sm py-2 lg:hidden"
            onClick={() => setDrawerOpen(true)}
          >
            Filters
          </button>
          <button
            className="btn-outline text-sm py-2"
            onClick={() => setShowMap((m) => !m)}
          >
            {showMap ? "List view" : "Map view"}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar (desktop) */}
        <aside className="w-72 shrink-0 hidden lg:block">
          <SearchFilters filters={filters} setFilters={setFilters} />
        </aside>

        {/* Drawer (mobile) */}
        {drawerOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-50 lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <div
              className="absolute left-0 top-0 bottom-0 w-80 bg-canvas p-4 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="mb-3 text-sm font-semibold"
                onClick={() => setDrawerOpen(false)}
              >
                ✕ Close
              </button>
              <SearchFilters filters={filters} setFilters={setFilters} />
            </div>
          </div>
        )}

        <main className="flex-1">
          {showMap ? (
            <div className="h-[70vh]">
              <MapView markers={markers} center={[7.0, 80.3]} zoom={8} />
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {listings.map((l) => (
                  <ListingCard key={l.id} listing={l} />
                ))}
              </div>
              {!loading && listings.length === 0 && (
                <p className="text-center text-gray-500 py-16">
                  No listings match your filters.
                </p>
              )}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() =>
                        setFilters((f) => ({ ...f, page: i + 1 }))
                      }
                      className={`w-9 h-9 rounded ${
                        filters.page === i + 1
                          ? "bg-primary text-white"
                          : "bg-white border"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
