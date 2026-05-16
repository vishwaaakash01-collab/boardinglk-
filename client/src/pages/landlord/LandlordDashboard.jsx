import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import VerifiedBadge from "../../components/VerifiedBadge";

export default function LandlordDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  useEffect(() => {
    api
      .get("/listings", { params: { pageSize: 100 } })
      .then((r) =>
        setListings(
          r.data.data.listings.filter((l) => l.landlord?.id === user.id)
        )
      );
    api.get("/inquiries").then((r) => setInquiries(r.data.data.inquiries));
  }, [user.id]);

  const active = listings.filter((l) => l.listingStatus === "ACTIVE").length;
  const filled = listings.filter((l) => l.listingStatus === "FILLED").length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-1">
        <h1 className="text-2xl font-bold">Landlord dashboard</h1>
        {user.status === "VERIFIED" && <VerifiedBadge />}
      </div>
      <p className="text-sm text-gray-500 mb-6">
        Verification: <b>{user.status}</b>
      </p>

      <div className="grid grid-cols-3 gap-5 mb-6">
        <div className="card p-5 text-center">
          <div className="text-3xl font-bold text-primary">{active}</div>
          <div className="text-sm text-gray-500">Active listings</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-3xl font-bold text-primary">{filled}</div>
          <div className="text-sm text-gray-500">Filled</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-3xl font-bold text-primary">
            {inquiries.length}
          </div>
          <div className="text-sm text-gray-500">Inquiries</div>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <Link to="/landlord/listings/new" className="btn-primary">
          + Add listing
        </Link>
        <Link to="/landlord/listings" className="btn-outline">
          Manage listings
        </Link>
        <Link to="/landlord/messages" className="btn-outline">
          View inquiries
        </Link>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-3">Recent inquiries</h2>
        {inquiries.length === 0 && (
          <p className="text-sm text-gray-400">No inquiries yet.</p>
        )}
        <ul className="text-sm space-y-2">
          {inquiries.slice(0, 6).map((i) => (
            <li key={i.id} className="flex justify-between border-b pb-2">
              <span>
                {i.boarder?.fullName} — {i.listing?.title}
              </span>
              <Link to="/landlord/messages" className="text-primary">
                reply
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
