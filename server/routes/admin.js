const express = require("express");
const prisma = require("../prisma/client");
const { requireAuth } = require("../middleware/auth");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

router.use(requireAuth, requireAdmin);

const PLAN_PRICE = { BOARDER: 500, LANDLORD: 1000, ADMIN: 0 };

// ---- Dashboard stats ----
router.get("/stats", async (req, res, next) => {
  try {
    const [
      totalUsers,
      boarders,
      landlords,
      pending,
      verified,
      suspended,
      totalListings,
      activeListings,
      filledListings,
      featured,
      inquiries,
      messages,
      reviews,
      paidUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { userType: "BOARDER" } }),
      prisma.user.count({ where: { userType: "LANDLORD" } }),
      prisma.user.count({ where: { status: "PENDING" } }),
      prisma.user.count({ where: { status: "VERIFIED" } }),
      prisma.user.count({ where: { status: "SUSPENDED" } }),
      prisma.listing.count(),
      prisma.listing.count({ where: { listingStatus: "ACTIVE" } }),
      prisma.listing.count({ where: { listingStatus: "FILLED" } }),
      prisma.listing.count({ where: { isFeatured: true } }),
      prisma.inquiry.count(),
      prisma.message.count(),
      prisma.review.count(),
      prisma.user.findMany({
        where: { hasPaid: true, userType: { not: "ADMIN" } },
        select: { userType: true },
      }),
    ]);

    const revenue = paidUsers.reduce(
      (sum, u) => sum + (PLAN_PRICE[u.userType] || 0),
      0
    );

    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        fullName: true,
        email: true,
        userType: true,
        status: true,
        createdAt: true,
      },
    });

    res.json({
      success: true,
      data: {
        users: { total: totalUsers, boarders, landlords, pending, verified, suspended },
        listings: { total: totalListings, active: activeListings, filled: filledListings, featured },
        engagement: { inquiries, messages, reviews },
        revenue: { total: revenue, payingUsers: paidUsers.length },
        recentUsers,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---- Users ----
router.get("/users", async (req, res, next) => {
  try {
    const { q, status, type } = req.query;
    const where = {};
    if (status) where.status = status;
    if (type) where.userType = type;
    if (q) {
      where.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
      ];
    }
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        userType: true,
        status: true,
        hasPaid: true,
        paidAt: true,
        createdAt: true,
        boarderProfile: true,
        landlordProfile: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: { users } });
  } catch (err) {
    next(err);
  }
});

async function setStatus(id, status, extra = {}) {
  const user = await prisma.user.update({
    where: { id },
    data: { status, ...extra },
  });
  if (status === "VERIFIED") {
    if (user.userType === "LANDLORD") {
      await prisma.landlordProfile.updateMany({
        where: { userId: user.id },
        data: { isVerified: true, verifiedAt: new Date() },
      });
    } else if (user.userType === "BOARDER") {
      await prisma.boarderProfile.updateMany({
        where: { userId: user.id },
        data: { verifiedAt: new Date() },
      });
    }
  }
  return user;
}

router.put("/users/:id/verify", async (req, res, next) => {
  try {
    await setStatus(req.params.id, "VERIFIED");
    res.json({ success: true, data: { message: "User verified" } });
  } catch (err) {
    next(err);
  }
});

router.put("/users/:id/reject", async (req, res, next) => {
  try {
    await setStatus(req.params.id, "REJECTED");
    res.json({ success: true, data: { message: "User rejected" } });
  } catch (err) {
    next(err);
  }
});

router.put("/users/:id/suspend", async (req, res, next) => {
  try {
    await setStatus(req.params.id, "SUSPENDED");
    res.json({ success: true, data: { message: "User suspended" } });
  } catch (err) {
    next(err);
  }
});

router.put("/users/:id/reactivate", async (req, res, next) => {
  try {
    await setStatus(req.params.id, "VERIFIED");
    res.json({ success: true, data: { message: "User reactivated" } });
  } catch (err) {
    next(err);
  }
});

// Manually grant/revoke a paid plan.
router.put("/users/:id/payment", async (req, res, next) => {
  try {
    const grant = req.body.grant !== false;
    await prisma.user.update({
      where: { id: req.params.id },
      data: { hasPaid: grant, paidAt: grant ? new Date() : null },
    });
    res.json({
      success: true,
      data: { message: grant ? "Plan unlocked" : "Plan revoked" },
    });
  } catch (err) {
    next(err);
  }
});

// ---- Listings ----
router.get("/listings", async (req, res, next) => {
  try {
    const { q, status } = req.query;
    const where = {};
    if (status) where.listingStatus = status;
    if (q) where.title = { contains: q };
    const listings = await prisma.listing.findMany({
      where,
      include: {
        landlord: { select: { fullName: true, email: true } },
        photos: true,
        _count: { select: { inquiries: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: { listings } });
  } catch (err) {
    next(err);
  }
});

router.put("/listings/:id/feature", async (req, res, next) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: req.params.id },
    });
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }
    const isFeatured = !listing.isFeatured;
    const updated = await prisma.listing.update({
      where: { id: req.params.id },
      data: {
        isFeatured,
        featuredUntil: isFeatured
          ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          : null,
      },
    });
    res.json({ success: true, data: { listing: updated } });
  } catch (err) {
    next(err);
  }
});

router.put("/listings/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body; // ACTIVE | INACTIVE | FILLED
    const updated = await prisma.listing.update({
      where: { id: req.params.id },
      data: { listingStatus: status },
    });
    res.json({ success: true, data: { listing: updated } });
  } catch (err) {
    next(err);
  }
});

router.delete("/listings/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    await prisma.$transaction([
      prisma.listingPhoto.deleteMany({ where: { listingId: id } }),
      prisma.review.deleteMany({ where: { listingId: id } }),
      prisma.savedListing.deleteMany({ where: { listingId: id } }),
      prisma.message.deleteMany({ where: { inquiry: { listingId: id } } }),
      prisma.inquiry.deleteMany({ where: { listingId: id } }),
      prisma.agreement.deleteMany({ where: { listingId: id } }),
      prisma.listing.delete({ where: { id } }),
    ]);
    res.json({ success: true, data: { message: "Listing deleted" } });
  } catch (err) {
    next(err);
  }
});

// ---- Payments & reports ----
router.get("/payments", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { hasPaid: true, userType: { not: "ADMIN" } },
      select: {
        id: true,
        fullName: true,
        email: true,
        userType: true,
        paidAt: true,
      },
      orderBy: { paidAt: "desc" },
    });
    const records = users.map((u) => ({
      ...u,
      amount: PLAN_PRICE[u.userType] || 0,
      plan:
        u.userType === "LANDLORD"
          ? "Landlord Premium"
          : "Boarder Unlimited Contact",
    }));
    const total = records.reduce((s, r) => s + r.amount, 0);
    res.json({ success: true, data: { records, total } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
