import { Link } from "react-router-dom";
import {
  formatLKR,
  roomTypeLabel,
  distanceLabel,
} from "../utils/formatters";
import VerifiedBadge from "./VerifiedBadge";

export default function ListingCard({ listing }) {
  const main =
    listing.photos?.find((p) => p.isMain) || listing.photos?.[0];
  const verified =
    listing.landlord?.status === "VERIFIED" ||
    listing.landlord?.landlordProfile?.isVerified;

  return (
    <Link
      to={`/listings/${listing.id}`}
      className="card overflow-hidden hover:shadow-md transition block"
    >
      <div className="h-44 bg-accent/60 relative">
        {main ? (
          <img
            src={main.photoPath}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-primary/40 text-sm">
            No photo
          </div>
        )}
        {listing.isFeatured && (
          <span className="absolute top-2 left-2 bg-primary text-white text-xs px-2 py-1 rounded-full">
            Featured
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-semibold text-ink line-clamp-1">
            {listing.title}
          </h3>
          {verified && <VerifiedBadge />}
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {listing.city}, {listing.district}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-primary font-bold">
            {formatLKR(listing.monthlyRent)}
            <span className="text-xs font-normal text-gray-500">/mo</span>
          </span>
          <span className="text-xs bg-accent px-2 py-1 rounded">
            {roomTypeLabel(listing.roomType)}
          </span>
        </div>
        <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
          {listing.distanceToUni != null && (
            <span>📍 {distanceLabel(listing.distanceToUni)} to campus</span>
          )}
          <span>
            ⭐ {listing.avgRating || 0} ({listing.reviewCount || 0})
          </span>
        </div>
      </div>
    </Link>
  );
}
