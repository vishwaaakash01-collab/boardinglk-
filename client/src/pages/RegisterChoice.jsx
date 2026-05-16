import { Link } from "react-router-dom";

export default function RegisterChoice() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-center mb-2">
        Create your free account
      </h1>
      <p className="text-center text-gray-500 mb-10">
        Choose how you want to use BoardingLK
      </p>
      <div className="grid md:grid-cols-2 gap-6">
        <Link
          to="/register/boarder"
          className="card p-8 text-center hover:shadow-md transition"
        >
          <div className="text-5xl mb-3">🎓</div>
          <h2 className="text-xl font-bold text-primary">
            I'm looking for a boarding
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            Students & working professionals. Verify your ID to contact
            landlords.
          </p>
        </Link>
        <Link
          to="/register/landlord"
          className="card p-8 text-center hover:shadow-md transition"
        >
          <div className="text-5xl mb-3">🏠</div>
          <h2 className="text-xl font-bold text-secondary">
            I have a boarding to rent
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            List your property. First listing is free.
          </p>
        </Link>
      </div>
    </div>
  );
}
