import { useEffect, useState, useCallback } from "react";
import api from "../utils/api";
import { formatLKR, formatDate } from "../utils/formatters";

const TABS = ["Dashboard", "Users", "Listings", "Payments"];

const Stat = ({ label, value, sub }) => (
  <div className="card p-4">
    <div className="text-2xl font-bold text-primary">{value}</div>
    <div className="text-sm text-gray-600">{label}</div>
    {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
  </div>
);

const Badge = ({ children, tone = "gray" }) => {
  const tones = {
    gray: "bg-gray-200 text-gray-700",
    green: "bg-secondary/15 text-secondary",
    red: "bg-red-100 text-red-600",
    amber: "bg-accent text-yellow-700",
    purple: "bg-primary/10 text-primary",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded ${tones[tone]}`}>
      {children}
    </span>
  );
};

function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(() => {
    api.get("/admin/stats").then((r) => setS(r.data.data));
  }, []);
  if (!s) return <p>Loading…</p>;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Total users" value={s.users.total}
          sub={`${s.users.boarders} boarders · ${s.users.landlords} landlords`} />
        <Stat label="Pending verifications" value={s.users.pending} />
        <Stat label="Active listings" value={s.listings.active}
          sub={`${s.listings.total} total · ${s.listings.featured} featured`} />
        <Stat label="Revenue" value={formatLKR(s.revenue.total)}
          sub={`${s.revenue.payingUsers} paying users`} />
        <Stat label="Inquiries" value={s.engagement.inquiries} />
        <Stat label="Messages" value={s.engagement.messages} />
        <Stat label="Reviews" value={s.engagement.reviews} />
        <Stat label="Suspended users" value={s.users.suspended} />
      </div>
      <div className="card p-5">
        <h3 className="font-semibold mb-3">Recent signups</h3>
        <table className="w-full text-sm">
          <tbody>
            {s.recentUsers.map((u) => (
              <tr key={u.id} className="border-b last:border-0">
                <td className="py-2">{u.fullName}</td>
                <td className="text-gray-500">{u.email}</td>
                <td><Badge tone="purple">{u.userType}</Badge></td>
                <td><Badge tone={u.status === "VERIFIED" ? "green" : "amber"}>{u.status}</Badge></td>
                <td className="text-gray-400 text-right">{formatDate(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Users() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState({ status: "", type: "" });

  const load = useCallback(() => {
    api
      .get("/admin/users", { params: { q, ...filter } })
      .then((r) => setUsers(r.data.data.users));
  }, [q, filter]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id, path, body) => {
    await api.put(`/admin/users/${id}/${path}`, body);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search name / email"
          value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-[160px]" value={filter.status}
          onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}>
          <option value="">All statuses</option>
          <option>PENDING</option><option>VERIFIED</option>
          <option>REJECTED</option><option>SUSPENDED</option>
        </select>
        <select className="input max-w-[160px]" value={filter.type}
          onChange={(e) => setFilter((f) => ({ ...f, type: e.target.value }))}>
          <option value="">All types</option>
          <option>BOARDER</option><option>LANDLORD</option><option>ADMIN</option>
        </select>
      </div>

      <div className="space-y-2">
        {users.map((u) => {
          const docs = u.boarderProfile || u.landlordProfile || {};
          const photos = [
            ["NIC front", docs.nicFrontPhoto],
            ["NIC back", docs.nicBackPhoto],
            ["ID card", docs.idCardPhoto],
            ["Selfie", docs.selfieWithNic || docs.selfiePhoto],
          ].filter(([, p]) => p);
          return (
            <div key={u.id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold">
                    {u.fullName}{" "}
                    <Badge tone="purple">{u.userType}</Badge>{" "}
                    <Badge tone={
                      u.status === "VERIFIED" ? "green"
                      : u.status === "SUSPENDED" || u.status === "REJECTED" ? "red"
                      : "amber"}>{u.status}</Badge>
                    {u.hasPaid && <Badge tone="green">PAID</Badge>}
                  </div>
                  <div className="text-sm text-gray-500">
                    {u.email} · {u.phone}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  {u.status !== "VERIFIED" && (
                    <button className="btn-secondary py-1.5"
                      onClick={() => act(u.id, "verify")}>Verify</button>
                  )}
                  {u.status !== "REJECTED" && (
                    <button className="text-red-600 px-2"
                      onClick={() => act(u.id, "reject")}>Reject</button>
                  )}
                  {u.status !== "SUSPENDED" ? (
                    <button className="text-red-600 px-2"
                      onClick={() => act(u.id, "suspend")}>Suspend</button>
                  ) : (
                    <button className="btn-outline py-1.5"
                      onClick={() => act(u.id, "reactivate")}>Reactivate</button>
                  )}
                  <button className="btn-outline py-1.5"
                    onClick={() => act(u.id, "payment", { grant: !u.hasPaid })}>
                    {u.hasPaid ? "Revoke plan" : "Unlock plan"}
                  </button>
                </div>
              </div>
              {photos.length > 0 && (
                <div className="flex gap-2 mt-3">
                  {photos.map(([label, p]) => (
                    <a key={label} href={p} target="_blank" rel="noreferrer"
                      className="text-xs">
                      <img src={p} alt={label}
                        className="h-16 w-24 object-cover rounded border" />
                      <span className="text-gray-500">{label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {users.length === 0 && (
          <p className="text-gray-400 text-sm">No users match.</p>
        )}
      </div>
    </div>
  );
}

function Listings() {
  const [listings, setListings] = useState([]);
  const [q, setQ] = useState("");

  const load = useCallback(() => {
    api
      .get("/admin/listings", { params: { q } })
      .then((r) => setListings(r.data.data.listings));
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  const feature = async (id) => {
    await api.put(`/admin/listings/${id}/feature`);
    load();
  };
  const setStatus = async (id, status) => {
    await api.put(`/admin/listings/${id}/status`, { status });
    load();
  };
  const remove = async (id) => {
    if (!confirm("Permanently delete this listing and all its data?")) return;
    await api.delete(`/admin/listings/${id}`);
    load();
  };

  return (
    <div className="space-y-3">
      <input className="input max-w-xs" placeholder="Search by title"
        value={q} onChange={(e) => setQ(e.target.value)} />
      {listings.map((l) => (
        <div key={l.id} className="card p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-semibold">
              {l.title}{" "}
              {l.isFeatured && <Badge tone="purple">Featured</Badge>}{" "}
              <Badge tone={l.listingStatus === "ACTIVE" ? "green" : "gray"}>
                {l.listingStatus}
              </Badge>
            </div>
            <div className="text-sm text-gray-500">
              {formatLKR(l.monthlyRent)}/mo · {l.city} · by {l.landlord?.fullName}
            </div>
            <div className="text-xs text-gray-400">
              {l._count?.inquiries || 0} inquiries · {l._count?.reviews || 0} reviews
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <button className="btn-outline py-1.5" onClick={() => feature(l.id)}>
              {l.isFeatured ? "Unfeature" : "Feature"}
            </button>
            {l.listingStatus !== "ACTIVE" ? (
              <button className="btn-secondary py-1.5"
                onClick={() => setStatus(l.id, "ACTIVE")}>Activate</button>
            ) : (
              <button className="btn-outline py-1.5"
                onClick={() => setStatus(l.id, "INACTIVE")}>Deactivate</button>
            )}
            <button className="text-red-600 px-2" onClick={() => remove(l.id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
      {listings.length === 0 && (
        <p className="text-gray-400 text-sm">No listings.</p>
      )}
    </div>
  );
}

function Payments() {
  const [data, setData] = useState({ records: [], total: 0 });
  useEffect(() => {
    api.get("/admin/payments").then((r) => setData(r.data.data));
  }, []);
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="text-sm text-gray-500">Total revenue</div>
        <div className="text-3xl font-bold text-primary">
          {formatLKR(data.total)}
        </div>
        <div className="text-xs text-gray-400">
          {data.records.length} paying users
        </div>
      </div>
      <div className="card p-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-2">User</th><th>Plan</th>
              <th>Amount</th><th className="text-right">Paid on</th>
            </tr>
          </thead>
          <tbody>
            {data.records.map((r) => (
              <tr key={r.id} className="border-b last:border-0">
                <td className="py-2">
                  {r.fullName}
                  <div className="text-xs text-gray-400">{r.email}</div>
                </td>
                <td>{r.plan}</td>
                <td>{formatLKR(r.amount)}</td>
                <td className="text-right text-gray-400">
                  {formatDate(r.paidAt)}
                </td>
              </tr>
            ))}
            {data.records.length === 0 && (
              <tr><td colSpan="4" className="text-gray-400 py-3">
                No payments yet.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("Dashboard");
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">Admin panel</h1>
      <p className="text-sm text-gray-500 mb-6">
        Manage users, listings, payments and platform health.
      </p>
      <div className="flex gap-2 mb-6 border-b">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-gray-500"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Dashboard" && <Dashboard />}
      {tab === "Users" && <Users />}
      {tab === "Listings" && <Listings />}
      {tab === "Payments" && <Payments />}
    </div>
  );
}
