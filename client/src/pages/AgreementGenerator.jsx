import { useEffect, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import AgreementForm from "../components/AgreementForm";

export default function AgreementGenerator() {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState([]);
  const [listingId, setListingId] = useState("");
  const [form, setForm] = useState({ noticePeriodDays: 30 });
  const [agreement, setAgreement] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/inquiries").then((r) => setInquiries(r.data.data.inquiries));
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const pickListing = async (id) => {
    setListingId(id);
    if (!id) return;
    const { data } = await api.get(`/listings/${id}`);
    const l = data.data.listing;
    setForm((f) => ({
      ...f,
      landlordName: l.landlord?.fullName || "",
      landlordAddress: l.address,
      monthlyRent: l.monthlyRent,
      advanceAmount: l.monthlyRent * l.advanceMonths,
      mealsIncluded: l.mealsIncluded,
      wifiIncluded: l.wifiIncluded,
      boarderName: user.userType === "BOARDER" ? user.fullName : f.boarderName,
    }));
  };

  const generate = async () => {
    setError("");
    if (!listingId || !form.landlordName || !form.boarderName || !form.startDate)
      return setError(
        "Listing, landlord name, boarder name and start date are required."
      );
    try {
      const { data } = await api.post("/agreements", {
        ...form,
        listingId,
      });
      setAgreement(data.data.agreement);
    } catch (e) {
      setError(e.response?.data?.message || "Could not generate agreement");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Generate boarding agreement</h1>
      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="card p-6 space-y-4">
        <div>
          <label className="text-sm font-medium block mb-1">
            Select listing
          </label>
          <select
            className="input"
            value={listingId}
            onChange={(e) => pickListing(e.target.value)}
          >
            <option value="">— choose from your inquiries —</option>
            {inquiries.map((i) => (
              <option key={i.listing.id} value={i.listing.id}>
                {i.listing.title}
              </option>
            ))}
          </select>
        </div>

        <AgreementForm form={form} set={set} />

        <button className="btn-primary" onClick={generate}>
          Generate agreement
        </button>
      </div>

      {agreement && (
        <div className="card p-6 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">
              Preview — {agreement.agreementNumber}
            </h2>
            <div className="flex gap-2">
              <a
                href={`/api/agreements/${agreement.id}/pdf`}
                className="btn-primary text-sm py-2"
              >
                Download PDF
              </a>
              <button
                className="btn-outline text-sm py-2"
                onClick={() =>
                  window.open(
                    `/api/agreements/${agreement.id}/preview`,
                    "_blank"
                  )
                }
              >
                Print / Open
              </button>
            </div>
          </div>
          <iframe
            title="agreement-preview"
            src={`/api/agreements/${agreement.id}/preview`}
            className="w-full h-[600px] border rounded"
          />
        </div>
      )}
    </div>
  );
}
