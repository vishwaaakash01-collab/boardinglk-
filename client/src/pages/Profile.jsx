import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">My profile</h1>
      <div className="card p-6 space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Full name</span>
          <span className="font-medium">{user.fullName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Email</span>
          <span className="font-medium">{user.email}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Phone</span>
          <span className="font-medium">{user.phone}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Account type</span>
          <span className="font-medium">{user.userType}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Status</span>
          <span
            className={`font-medium ${
              user.status === "VERIFIED"
                ? "text-secondary"
                : "text-yellow-600"
            }`}
          >
            {user.status}
          </span>
        </div>
        {user.permanentAddress && (
          <div className="flex justify-between">
            <span className="text-gray-500">Address</span>
            <span className="font-medium">{user.permanentAddress}</span>
          </div>
        )}
      </div>
    </div>
  );
}
