import { useNavigate } from "react-router-dom";

export default function ContactModal({ open, onClose }) {
  const navigate = useNavigate();
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-4xl mb-3">🔒</div>
        <h2 className="text-2xl font-bold text-primary mb-2">
          Register to Contact
        </h2>
        <p className="text-gray-600 mb-6">
          Create a free account to message landlords directly. Your information
          stays private and secure.
        </p>
        <div className="flex flex-col gap-3">
          <button
            className="btn-primary"
            onClick={() => navigate("/register")}
          >
            Register Free
          </button>
          <button
            className="btn-outline"
            onClick={() => navigate("/login")}
          >
            Already have an account? Login
          </button>
        </div>
      </div>
    </div>
  );
}
