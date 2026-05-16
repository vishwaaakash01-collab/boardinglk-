import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import ContactModal from "../components/ContactModal";
import MapView from "../components/MapView";
import VerifiedBadge from "../components/VerifiedBadge";
import {
  formatLKR,
  roomTypeLabel,
  genderLabel,
  distanceLabel,
} from "../utils/formatters";

const AMENITIES = [
  ["wifiIncluded", "WiFi"],
  ["mealsIncluded", "Meals"],
  ["acAvailable", "AC"],
  ["hotWater", "Hot water"],
  ["parkingAvailable", "Parking"],
  ["attachedBathroom", "Attached bathroom"],
];

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [msg, setMsg] = useState("");

  const load = () =>
    api.get(`/listings/${id}`).then((r) => setListing(r.data.data.listing));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!listing) return <div className="p-10 text-center">Loading…</div>;

  const verified =
    listing.landlord?.status === "VERIFIED" ||
    listing.landlord?.landlordProfile?.isVerified;
  const photos = listing.photos || [];

  const handleContact = async () => {
    if (!user) return setShowModal(true);
    if (user.userType === "LANDLORD") return; // disabled button anyway
    try {
      await api.post("/inquiries", {
        listingId: id,
        message: msg || "Hi, is this still available?",
      });
      navigate("/messages");
    } catch (e) {
      if (e.response?.status === 402) {
        if (
          window.confirm(
            `${e.response.data.message}\n\nGo to the payment page now?`
          )
        )
          navigate("/payment");
        return;
      }
      alert(e.response?.data?.message || "Could not start inquiry");
    }
  };

  const handleSave = async () => {
    if (!user) return setShowModal(true);
    try {
      if (saved) {
        await api.delete(`/saved/${id}`);
        setSaved(false);
      } else {
        await api.post(`/saved/${id}`);
        setSaved(true);
      }
    } catch {
      setShowModal(true);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return setShowModal(true);
    try {
      await api.post(`/listings/${id}/reviews`, reviewForm);
      setReviewForm({ rating: 5, comment: "" });
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Could not post review");
    }
  };

  const isLandlordViewer = user?.userType === "LANDLORD";

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <ContactModal open={showModal} onClose={() => setShowModal(false)} />

      {/* Gallery */}
      <div className="card overflow-hidden">
        <div className="h-80 bg-accent/60">
          {photos[activePhoto] ? (
            <img
              src={photos[activePhoto].photoPath}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-primary/40">
              No photos available
            </div>
          )}
        </div>
        {photos.length > 1 && (
          <div className="flex gap-2 p-3 overflow-x-auto">
            {photos.map((p, i) => (
              <img
                key={p.id}
                src={p.photoPath}
                onClick={() => setActivePhoto(i)}
                className={`h-16 w-24 object-cover rounded cursor-pointer ${
                  i === activePhoto ? "ring-2 ring-primary" : ""
                }`}
                alt=""
              />
            ))}
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-6">
        <div className="md:col-span-2 space-y-6">
          <div>
            <div className="flex items-start justify-between">
              <h1 className="text-2xl font-bold">{listing.title}</h1>
              <button
                onClick={handleSave}
                className="text-2xl"
                title="Save listing"
              >
                {saved ? "❤️" : "🤍"}
              </button>
            </div>
            <p className="text-gray-500 mt-1">
              {listing.address}, {listing.city}, {listing.district}
            </p>
            <div className="flex items-center gap-3 mt-2 text-sm">
              <span>
                ⭐ {listing.avgRating || 0} ({listing.reviewCount || 0} reviews)
              </span>
              {listing.distanceToUni != null && (
                <span>📍 {distanceLabel(listing.distanceToUni)} to campus</span>
              )}
            </div>
          </div>

          <div className="card p-4">
            <h2 className="font-semibold mb-2">Description</h2>
            <p className="text-sm text-gray-600 whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          <div className="card p-4 grid grid-cols-2 gap-3 text-sm">
            <div>Room type: <b>{roomTypeLabel(listing.roomType)}</b></div>
            <div>Gender: <b>{genderLabel(listing.genderPreference)}</b></div>
            <div>Max occupants: <b>{listing.maxOccupants}</b></div>
            <div>Advance: <b>{listing.advanceMonths} months</b></div>
          </div>

          <div className="card p-4">
            <h2 className="font-semibold mb-2">Amenities</h2>
            <div className="flex flex-wrap gap-2 text-sm">
              {AMENITIES.filter(([k]) => listing[k]).map(([k, label]) => (
                <span
                  key={k}
                  className="bg-accent px-3 py-1 rounded-full"
                >
                  ✓ {label}
                </span>
              ))}
            </div>
          </div>

          {listing.latitude &&
            (user && user.hasPaid ? (
              <div className="card overflow-hidden h-72">
                <MapView
                  center={[listing.latitude, listing.longitude]}
                  zoom={15}
                  markers={[
                    {
                      id: listing.id,
                      lat: listing.latitude,
                      lng: listing.longitude,
                      label: listing.title,
                    },
                  ]}
                />
              </div>
            ) : (
              <div className="card overflow-hidden h-72 relative">
                <div className="absolute inset-0 blur-md scale-110">
                  <MapView
                    center={[listing.latitude, listing.longitude]}
                    zoom={13}
                    markers={[]}
                  />
                </div>
                <div className="absolute inset-0 bg-white/40 flex flex-col items-center justify-center text-center px-6">
                  <div className="text-3xl mb-2">🔒</div>
                  <p className="font-semibold text-ink">
                    Exact location is locked
                  </p>
                  <p className="text-sm text-gray-600 mb-3">
                    {user
                      ? "Make a payment to view boarding locations on the map."
                      : "Register and upgrade to view boarding locations."}
                  </p>
                  <button
                    className="btn-primary text-sm py-2"
                    onClick={() =>
                      user ? navigate("/payment") : setShowModal(true)
                    }
                  >
                    {user ? "Make payment" : "Register / Login"}
                  </button>
                </div>
              </div>
            ))}

          {/* Reviews */}
          <div className="card p-4">
            <h2 className="font-semibold mb-3">
              Reviews ({listing.reviews?.length || 0})
            </h2>
            <div className="space-y-3">
              {listing.reviews?.map((r) => (
                <div key={r.id} className="border-b pb-3 last:border-0">
                  <div className="flex items-center gap-2 text-sm">
                    <b>{r.reviewer?.fullName || "User"}</b>
                    <span className="text-yellow-500">
                      {"★".repeat(r.rating)}
                      {"☆".repeat(5 - r.rating)}
                    </span>
                    {r.isVerified && (
                      <span className="text-secondary text-xs">
                        ✓ Verified stay
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                </div>
              ))}
              {(!listing.reviews || listing.reviews.length === 0) && (
                <p className="text-sm text-gray-400">No reviews yet.</p>
              )}
            </div>

            <form onSubmit={submitReview} className="mt-4 space-y-2">
              <h3 className="font-medium text-sm">Leave a review</h3>
              <select
                className="input"
                value={reviewForm.rating}
                onChange={(e) =>
                  setReviewForm((f) => ({
                    ...f,
                    rating: Number(e.target.value),
                  }))
                }
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} star{n > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
              <textarea
                className="input"
                rows="2"
                placeholder="Share your experience…"
                value={reviewForm.comment}
                onChange={(e) =>
                  setReviewForm((f) => ({ ...f, comment: e.target.value }))
                }
              />
              <button className="btn-secondary text-sm">Post review</button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5 sticky top-20">
            <div className="text-3xl font-bold text-primary">
              {formatLKR(listing.monthlyRent)}
              <span className="text-sm font-normal text-gray-500">/month</span>
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Advance: {formatLKR(listing.monthlyRent * listing.advanceMonths)}
            </div>

            <div className="mt-4 text-sm">
              <div className="flex items-center gap-2">
                <span>Landlord: {listing.landlord?.fullName}</span>
                {verified && <VerifiedBadge />}
              </div>
            </div>

            {isLandlordViewer ? (
              <button
                disabled
                title="Switch to a boarder account to contact"
                className="w-full mt-4 bg-gray-200 text-gray-500 py-2.5 rounded-lg cursor-not-allowed"
              >
                You cannot contact as a landlord
              </button>
            ) : (
              <>
                {user && (
                  <textarea
                    className="input mt-4"
                    rows="2"
                    placeholder="Optional message to the landlord"
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                  />
                )}
                <button
                  onClick={handleContact}
                  className="btn-primary w-full mt-3"
                >
                  Contact Landlord
                </button>
              </>
            )}
            <p className="text-xs text-gray-400 mt-2 text-center">
              {user
                ? "Your contact stays private."
                : "Registration is free!"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
