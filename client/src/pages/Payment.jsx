import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { formatLKR } from "../utils/formatters";

export default function Payment() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/payments/plan")
      .then((r) => setPlan(r.data.data))
      .catch(() => {});
  }, []);

  const pay = async () => {
    setError("");
    setPaying(true);
    try {
      await api.post("/payments/checkout");
      await refresh();
      setDone(true);
    } catch (e) {
      setError(e.response?.data?.message || "Payment failed");
    } finally {
      setPaying(false);
    }
  };

  const alreadyPaid = user?.hasPaid || plan?.hasPaid;

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <h1 className="text-2xl font-bold text-center mb-2">Upgrade your plan</h1>
      <p className="text-center text-gray-500 text-sm mb-8">
        {user?.userType === "LANDLORD"
          ? "Unlock map visibility and unlimited listings."
          : "Unlock contacting unlimited boardings."}
      </p>

      {done || alreadyPaid ? (
        <div className="card p-8 text-center">
          <div className="text-5xl mb-3">✅</div>
          <h2 className="text-xl font-bold text-secondary">Plan active</h2>
          <p className="text-gray-500 text-sm mt-2">
            Map locations are now visible and contact limits removed.
          </p>
          <button
            className="btn-primary mt-6"
            onClick={() => navigate("/search")}
          >
            Browse boardings
          </button>
        </div>
      ) : (
        <div className="card p-8">
          <div className="text-center border-b pb-5 mb-5">
            <div className="text-sm text-gray-500">
              {plan?.label || "BoardingLK Plan"}
            </div>
            <div className="text-4xl font-extrabold text-primary mt-1">
              {plan ? formatLKR(plan.amount) : "…"}
            </div>
            <div className="text-xs text-gray-400">one-time</div>
          </div>

          <ul className="text-sm space-y-2 mb-6">
            <li>✓ View exact map locations of boardings</li>
            <li>
              ✓{" "}
              {user?.userType === "LANDLORD"
                ? "List unlimited boardings"
                : "Contact unlimited boardings (not just 1)"}
            </li>
            <li>✓ Priority support</li>
          </ul>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded mb-4">
              {error}
            </div>
          )}

          <button
            className="btn-primary w-full"
            onClick={pay}
            disabled={paying}
          >
            {paying ? "Processing…" : `Pay ${plan ? formatLKR(plan.amount) : ""}`}
          </button>
          <p className="text-[11px] text-gray-400 text-center mt-3">
            Demo checkout — no real card is charged.
          </p>
        </div>
      )}
    </div>
  );
}
