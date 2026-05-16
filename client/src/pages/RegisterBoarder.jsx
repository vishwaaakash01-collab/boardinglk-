import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

const FileField = ({ label, name, onChange, required }) => {
  const [preview, setPreview] = useState(null);
  return (
    <div>
      <label className="font-medium text-sm block mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const f = e.target.files[0];
          onChange(name, f);
          if (f) setPreview(URL.createObjectURL(f));
        }}
      />
      {preview && (
        <img
          src={preview}
          alt=""
          className="h-24 mt-2 rounded border object-cover"
        />
      )}
    </div>
  );
};

export default function RegisterBoarder() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [universities, setUniversities] = useState([]);
  const [form, setForm] = useState({
    boarderType: "UNIVERSITY_STUDENT",
  });
  const [files, setFiles] = useState({});
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/universities").then((r) =>
      setUniversities(r.data.data.universities)
    );
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setFile = (k, v) => setFiles((f) => ({ ...f, [k]: v }));

  const next = () => {
    setError("");
    if (step === 1) {
      if (!form.fullName || !form.email || !form.password || !form.phone)
        return setError("Please fill all required fields.");
      if (form.password !== form.confirmPassword)
        return setError("Passwords do not match.");
    }
    if (step === 2) {
      if (!files.nicFrontPhoto || !files.nicBackPhoto || !files.selfieWithNic)
        return setError("NIC photos and selfie are required.");
    }
    if (step === 3) {
      if (!form.emergencyName || !form.emergencyPhone || !form.emergencyRelation)
        return setError("Emergency contact details are required.");
    }
    setStep((s) => s + 1);
  };

  const submit = async () => {
    setError("");
    if (!agree) return setError("Please accept the terms & conditions.");
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v != null && fd.append(k, v));
      Object.entries(files).forEach(([k, v]) => v && fd.append(k, v));
      await api.post("/auth/register-boarder", fd);
      setDone(true);
    } catch (e) {
      setError(e.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (done)
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-2xl font-bold">Registration submitted!</h1>
        <p className="text-gray-500 mt-2">
          We will verify your documents within 24 hours.
        </p>
        <button
          className="btn-primary mt-6"
          onClick={() => navigate("/login")}
        >
          Go to login
        </button>
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">Boarder registration</h1>
      <div className="flex gap-2 mb-6">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className={`flex-1 h-1.5 rounded ${
              n <= step ? "bg-primary" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="card p-6 space-y-4">
        {step === 1 && (
          <>
            <h2 className="font-semibold">Step 1 — Personal info</h2>
            <input className="input" placeholder="Full name *"
              onChange={(e) => set("fullName", e.target.value)} />
            <input className="input" type="email" placeholder="Email *"
              onChange={(e) => set("email", e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <input className="input" type="password" placeholder="Password *"
                onChange={(e) => set("password", e.target.value)} />
              <input className="input" type="password" placeholder="Confirm password *"
                onChange={(e) => set("confirmPassword", e.target.value)} />
            </div>
            <input className="input" placeholder="Mobile number *"
              onChange={(e) => set("phone", e.target.value)} />
            <input className="input" type="date" placeholder="Date of birth"
              onChange={(e) => set("dateOfBirth", e.target.value)} />
            <textarea className="input" placeholder="Permanent address"
              onChange={(e) => set("permanentAddress", e.target.value)} />
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-semibold">Step 2 — Type & ID verification</h2>
            <select className="input"
              value={form.boarderType}
              onChange={(e) => set("boarderType", e.target.value)}>
              <option value="UNIVERSITY_STUDENT">University Student</option>
              <option value="WORKING_PROFESSIONAL">Working Professional</option>
              <option value="OTHER">Other</option>
            </select>
            {form.boarderType === "UNIVERSITY_STUDENT" && (
              <>
                <select className="input"
                  onChange={(e) => set("university", e.target.value)}>
                  <option value="">Select university</option>
                  {universities.map((u) => (
                    <option key={u.id} value={u.name}>{u.name}</option>
                  ))}
                </select>
                <input className="input" placeholder="Student ID number"
                  onChange={(e) => set("studentIdNumber", e.target.value)} />
              </>
            )}
            {form.boarderType === "WORKING_PROFESSIONAL" && (
              <>
                <input className="input" placeholder="Workplace name"
                  onChange={(e) => set("workplaceName", e.target.value)} />
                <input className="input" placeholder="Workplace address"
                  onChange={(e) => set("workplaceAddress", e.target.value)} />
              </>
            )}
            <FileField label="NIC front photo" name="nicFrontPhoto" onChange={setFile} required />
            <FileField label="NIC back photo" name="nicBackPhoto" onChange={setFile} required />
            <FileField label="Student / Work ID photo" name="idCardPhoto" onChange={setFile} required />
            <FileField label="Selfie holding NIC" name="selfieWithNic" onChange={setFile} required />
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="font-semibold">Step 3 — Emergency contact</h2>
            <input className="input" placeholder="Emergency contact name *"
              onChange={(e) => set("emergencyName", e.target.value)} />
            <input className="input" placeholder="Relationship *"
              onChange={(e) => set("emergencyRelation", e.target.value)} />
            <input className="input" placeholder="Emergency phone *"
              onChange={(e) => set("emergencyPhone", e.target.value)} />
            <hr />
            <input className="input" placeholder="Guardian full name"
              onChange={(e) => set("guardianName", e.target.value)} />
            <input className="input" placeholder="Guardian NIC"
              onChange={(e) => set("guardianNic", e.target.value)} />
            <input className="input" placeholder="Guardian phone"
              onChange={(e) => set("guardianPhone", e.target.value)} />
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="font-semibold">Step 4 — Review & submit</h2>
            <div className="text-sm bg-canvas p-4 rounded space-y-1">
              <div>Name: {form.fullName}</div>
              <div>Email: {form.email}</div>
              <div>Phone: {form.phone}</div>
              <div>Type: {form.boarderType}</div>
              {form.university && <div>University: {form.university}</div>}
              <div>Emergency: {form.emergencyName} ({form.emergencyRelation})</div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={agree}
                onChange={(e) => setAgree(e.target.checked)} />
              I accept the terms & conditions
            </label>
          </>
        )}

        <div className="flex justify-between pt-2">
          {step > 1 ? (
            <button className="btn-outline" onClick={() => setStep((s) => s - 1)}>
              Back
            </button>
          ) : <span />}
          {step < 4 ? (
            <button className="btn-primary" onClick={next}>
              Next
            </button>
          ) : (
            <button className="btn-primary" onClick={submit} disabled={submitting}>
              {submitting ? "Submitting…" : "Submit"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
