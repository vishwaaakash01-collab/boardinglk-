export default function AgreementForm({ form, set }) {
  const field = (label, key, props = {}) => (
    <div>
      <label className="text-sm font-medium block mb-1">{label}</label>
      <input
        className="input"
        value={form[key] || ""}
        onChange={(e) => set(key, e.target.value)}
        {...props}
      />
    </div>
  );

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {field("Landlord name", "landlordName")}
      {field("Landlord NIC", "landlordNic")}
      {field("Landlord address", "landlordAddress")}
      {field("Landlord phone", "landlordPhone")}
      {field("Boarder name", "boarderName")}
      {field("Boarder NIC", "boarderNic")}
      {field("Boarder university / workplace", "boarderUniversity")}
      {field("Boarder guardian", "boarderGuardian")}
      {field("Monthly rent (LKR)", "monthlyRent", { type: "number" })}
      {field("Advance amount (LKR)", "advanceAmount", { type: "number" })}
      {field("Start date", "startDate", { type: "date" })}
      {field("Notice period (days)", "noticePeriodDays", { type: "number" })}
      <div className="md:col-span-2">
        <label className="text-sm font-medium block mb-1">
          Additional terms
        </label>
        <textarea
          className="input"
          rows="3"
          value={form.additionalTerms || ""}
          onChange={(e) => set("additionalTerms", e.target.value)}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!form.mealsIncluded}
          onChange={(e) => set("mealsIncluded", e.target.checked)}
        />
        Meals included
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!form.wifiIncluded}
          onChange={(e) => set("wifiIncluded", e.target.checked)}
        />
        WiFi included
      </label>
    </div>
  );
}
