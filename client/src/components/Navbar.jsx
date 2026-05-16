import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const isLandlord = user?.userType === "LANDLORD";

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-extrabold text-primary">
          Boarding<span className="text-secondary">LK</span>
        </Link>

        <div className="flex items-center gap-3 text-sm">
          <Link to="/search" className="font-medium hover:text-primary">
            Browse
          </Link>

          {!user && (
            <>
              <Link to="/login" className="font-medium hover:text-primary">
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm py-2">
                Register Free
              </Link>
            </>
          )}

          {user && !isLandlord && user.userType === "BOARDER" && (
            <>
              <Link to="/dashboard" className="font-medium hover:text-primary">
                Dashboard
              </Link>
              <Link to="/saved" className="font-medium hover:text-primary">
                Saved
              </Link>
              <Link to="/messages" className="font-medium hover:text-primary">
                Messages
              </Link>
            </>
          )}

          {user?.userType === "ADMIN" && (
            <Link to="/admin" className="font-medium hover:text-primary">
              Admin
            </Link>
          )}

          {isLandlord && (
            <>
              <Link
                to="/landlord/dashboard"
                className="font-medium hover:text-primary"
              >
                Dashboard
              </Link>
              <Link
                to="/landlord/listings"
                className="font-medium hover:text-primary"
              >
                My Listings
              </Link>
              <Link
                to="/landlord/messages"
                className="font-medium hover:text-primary"
              >
                Inquiries
              </Link>
            </>
          )}

          {user && user.userType !== "ADMIN" && !user.hasPaid && (
            <Link
              to="/payment"
              className="font-semibold text-secondary hover:opacity-80"
            >
              ⭐ Upgrade
            </Link>
          )}

          {user && (
            <>
              <span className="text-gray-500 hidden sm:inline">
                {user.fullName}
              </span>
              <button
                onClick={handleLogout}
                className="btn-outline text-sm py-2"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
