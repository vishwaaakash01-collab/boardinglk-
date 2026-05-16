import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAuth } from "./context/AuthContext";

import Home from "./pages/Home";
import Search from "./pages/Search";
import ListingDetail from "./pages/ListingDetail";
import RegisterChoice from "./pages/RegisterChoice";
import RegisterBoarder from "./pages/RegisterBoarder";
import RegisterLandlord from "./pages/RegisterLandlord";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Messages from "./pages/Messages";
import SavedListings from "./pages/SavedListings";
import Profile from "./pages/Profile";
import LandlordDashboard from "./pages/landlord/LandlordDashboard";
import ManageListings from "./pages/landlord/ManageListings";
import NewListing from "./pages/landlord/NewListing";
import LandlordMessages from "./pages/landlord/LandlordMessages";
import AgreementGenerator from "./pages/AgreementGenerator";
import Payment from "./pages/Payment";
import Admin from "./pages/Admin";

function Protected({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10 text-center">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.userType !== role)
    return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/register" element={<RegisterChoice />} />
        <Route path="/register/boarder" element={<RegisterBoarder />} />
        <Route path="/register/landlord" element={<RegisterLandlord />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <Protected role="BOARDER">
              <Dashboard />
            </Protected>
          }
        />
        <Route
          path="/messages"
          element={
            <Protected>
              <Messages />
            </Protected>
          }
        />
        <Route
          path="/saved"
          element={
            <Protected>
              <SavedListings />
            </Protected>
          }
        />
        <Route
          path="/profile"
          element={
            <Protected>
              <Profile />
            </Protected>
          }
        />

        <Route
          path="/landlord/dashboard"
          element={
            <Protected role="LANDLORD">
              <LandlordDashboard />
            </Protected>
          }
        />
        <Route
          path="/landlord/listings"
          element={
            <Protected role="LANDLORD">
              <ManageListings />
            </Protected>
          }
        />
        <Route
          path="/landlord/listings/new"
          element={
            <Protected role="LANDLORD">
              <NewListing />
            </Protected>
          }
        />
        <Route
          path="/landlord/messages"
          element={
            <Protected role="LANDLORD">
              <LandlordMessages />
            </Protected>
          }
        />
        <Route
          path="/agreements/new"
          element={
            <Protected>
              <AgreementGenerator />
            </Protected>
          }
        />
        <Route
          path="/payment"
          element={
            <Protected>
              <Payment />
            </Protected>
          }
        />
        <Route
          path="/admin"
          element={
            <Protected role="ADMIN">
              <Admin />
            </Protected>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
