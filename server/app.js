const path = require("path");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/auth");
const listingRoutes = require("./routes/listings");
const inquiryRoutes = require("./routes/inquiries");
const reviewRoutes = require("./routes/reviews");
const savedRoutes = require("./routes/saved");
const agreementRoutes = require("./routes/agreements");
const universityRoutes = require("./routes/universities");
const adminRoutes = require("./routes/admin");
const paymentRoutes = require("./routes/payments");

const app = express();

// Behind a cloud TLS proxy (Render/Railway) — needed for secure cookies.
app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const uploadDir = path.resolve(__dirname, "uploads");
app.use("/uploads", express.static(uploadDir));

app.get("/api/health", (req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api", reviewRoutes); // mounts /api/listings/:id/reviews
app.use("/api/saved", savedRoutes);
app.use("/api/agreements", agreementRoutes);
app.use("/api/universities", universityRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);

// Unknown API routes → JSON 404.
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// In production, serve the built React app and let the SPA handle routing.
if (process.env.NODE_ENV === "production") {
  const clientDist = path.resolve(__dirname, "../client/dist");
  app.use(express.static(clientDist));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
} else {
  app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
  });
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res
    .status(status)
    .json({ success: false, message: err.message || "Internal server error" });
});

module.exports = app;
