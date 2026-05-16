export function formatLKR(amount) {
  if (amount == null) return "—";
  return `Rs. ${Number(amount).toLocaleString("en-LK")}`;
}

export function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function roomTypeLabel(t) {
  return (
    {
      SINGLE: "Single Room",
      SHARED: "Shared Room",
      ANNEX: "Annex",
      FULL_HOUSE: "Full House",
    }[t] || t
  );
}

export function genderLabel(g) {
  return { MALE: "Male only", FEMALE: "Female only", ANY: "Any gender" }[g] || g;
}

export function distanceLabel(km) {
  if (km == null) return null;
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}
