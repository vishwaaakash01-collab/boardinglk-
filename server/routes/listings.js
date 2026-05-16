const express = require("express");
const prisma = require("../prisma/client");
const { requireAuth, optionalAuth } = require("../middleware/auth");
const requireLandlord = require("../middleware/requireLandlord");
const upload = require("../middleware/upload");
const { haversineKm } = require("../services/distanceCalc");

const router = express.Router();

const AMENITY_MAP = {
  wifi: "wifiIncluded",
  meals: "mealsIncluded",
  ac: "acAvailable",
  hotwater: "hotWater",
  parking: "parkingAvailable",
  bathroom: "attachedBathroom",
};

function withRating(listing) {
  const reviews = listing.reviews || [];
  const avg =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;
  return {
    ...listing,
    avgRating: Math.round(avg * 10) / 10,
    reviewCount: reviews.length,
  };
}

// GET /api/listings — public search/filter
router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const {
      universityId,
      district,
      city,
      maxRent,
      minRent,
      roomType,
      genderPreference,
      amenities,
      radius,
      sort,
      mine,
      page = 1,
      pageSize = 12,
    } = req.query;

    const where = { listingStatus: "ACTIVE" };

    // Landlord viewing their own listings — include all statuses.
    if (mine === "true" && req.user && req.user.userType === "LANDLORD") {
      delete where.listingStatus;
      where.landlordId = req.user.id;
    }
    if (district) where.district = { contains: district };
    if (city) where.city = { contains: city };
    if (roomType) where.roomType = roomType;
    if (genderPreference && genderPreference !== "ANY") {
      where.genderPreference = { in: [genderPreference, "ANY"] };
    }
    if (minRent || maxRent) {
      where.monthlyRent = {};
      if (minRent) where.monthlyRent.gte = Number(minRent);
      if (maxRent) where.monthlyRent.lte = Number(maxRent);
    }
    if (universityId) where.universityId = universityId;

    if (amenities) {
      const list = String(amenities).split(",").filter(Boolean);
      list.forEach((a) => {
        const field = AMENITY_MAP[a.trim().toLowerCase()];
        if (field) where[field] = true;
      });
    }

    let listings = await prisma.listing.findMany({
      where,
      include: {
        university: true,
        photos: { orderBy: { order: "asc" } },
        reviews: true,
        landlord: {
          select: { id: true, fullName: true, status: true },
        },
      },
    });

    listings = listings.map(withRating);

    // Radius filter relative to selected university
    if (universityId && radius) {
      const uni = await prisma.university.findUnique({
        where: { id: universityId },
      });
      if (uni) {
        const r = Number(radius);
        listings = listings
          .map((l) => ({
            ...l,
            distanceToUni:
              l.latitude != null && l.longitude != null
                ? haversineKm(uni.latitude, uni.longitude, l.latitude, l.longitude)
                : l.distanceToUni,
          }))
          .filter(
            (l) => l.distanceToUni == null || l.distanceToUni <= r
          );
      }
    }

    switch (sort) {
      case "price_asc":
        listings.sort((a, b) => a.monthlyRent - b.monthlyRent);
        break;
      case "price_desc":
        listings.sort((a, b) => b.monthlyRent - a.monthlyRent);
        break;
      case "rating":
        listings.sort((a, b) => b.avgRating - a.avgRating);
        break;
      case "distance":
        listings.sort(
          (a, b) => (a.distanceToUni ?? 1e9) - (b.distanceToUni ?? 1e9)
        );
        break;
      default:
        listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    // Featured first
    listings.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

    const total = listings.length;
    const p = Math.max(1, Number(page));
    const ps = Math.max(1, Number(pageSize));
    const paged = listings.slice((p - 1) * ps, p * ps);

    res.json({
      success: true,
      data: { listings: paged, total, page: p, pageSize: ps },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/:id — public detail
router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: req.params.id },
      include: {
        university: true,
        photos: { orderBy: { order: "asc" } },
        reviews: {
          include: { reviewer: { select: { fullName: true } } },
          orderBy: { createdAt: "desc" },
        },
        landlord: {
          select: {
            id: true,
            fullName: true,
            status: true,
            landlordProfile: { select: { isVerified: true } },
          },
        },
      },
    });
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }
    res.json({ success: true, data: { listing: withRating(listing) } });
  } catch (err) {
    next(err);
  }
});

// POST /api/listings — landlord only
router.post("/", requireAuth, requireLandlord, async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.title || !b.description || !b.address || !b.district || !b.city) {
      return res.status(400).json({
        success: false,
        message: "Title, description, address, district and city are required",
      });
    }

    const activeCount = await prisma.listing.count({
      where: { landlordId: req.user.id, listingStatus: "ACTIVE" },
    });
    const isPaid = activeCount >= 1; // first active listing is free

    let distanceToUni = b.distanceToUni ? Number(b.distanceToUni) : null;
    if (
      b.universityId &&
      b.latitude &&
      b.longitude &&
      distanceToUni == null
    ) {
      const uni = await prisma.university.findUnique({
        where: { id: b.universityId },
      });
      if (uni) {
        distanceToUni = haversineKm(
          uni.latitude,
          uni.longitude,
          Number(b.latitude),
          Number(b.longitude)
        );
      }
    }

    const listing = await prisma.listing.create({
      data: {
        landlordId: req.user.id,
        universityId: b.universityId || null,
        title: b.title,
        description: b.description,
        address: b.address,
        district: b.district,
        city: b.city,
        latitude: b.latitude ? Number(b.latitude) : null,
        longitude: b.longitude ? Number(b.longitude) : null,
        distanceToUni,
        roomType: b.roomType || "SINGLE",
        monthlyRent: Number(b.monthlyRent || 0),
        advanceMonths: Number(b.advanceMonths || 2),
        maxOccupants: Number(b.maxOccupants || 1),
        genderPreference: b.genderPreference || "ANY",
        mealsIncluded: b.mealsIncluded === true || b.mealsIncluded === "true",
        wifiIncluded: b.wifiIncluded === true || b.wifiIncluded === "true",
        acAvailable: b.acAvailable === true || b.acAvailable === "true",
        hotWater: b.hotWater === true || b.hotWater === "true",
        parkingAvailable:
          b.parkingAvailable === true || b.parkingAvailable === "true",
        attachedBathroom:
          b.attachedBathroom === true || b.attachedBathroom === "true",
        isPaid,
      },
    });

    res.status(201).json({
      success: true,
      data: {
        listing,
        isPaid,
        message: isPaid
          ? "This is an additional listing — a Rs. 500/month fee applies."
          : "Your first listing is free and is now live.",
      },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/listings/:id — edit own listing
router.put("/:id", requireAuth, requireLandlord, async (req, res, next) => {
  try {
    const existing = await prisma.listing.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }
    if (existing.landlordId !== req.user.id) {
      return res
        .status(403)
        .json({ success: false, message: "Not your listing" });
    }
    const b = req.body;
    const data = {};
    [
      "title",
      "description",
      "address",
      "district",
      "city",
      "roomType",
      "genderPreference",
      "universityId",
    ].forEach((k) => {
      if (b[k] !== undefined) data[k] = b[k] || null;
    });
    ["monthlyRent", "advanceMonths", "maxOccupants", "distanceToUni"].forEach(
      (k) => {
        if (b[k] !== undefined && b[k] !== "") data[k] = Number(b[k]);
      }
    );
    ["latitude", "longitude"].forEach((k) => {
      if (b[k] !== undefined && b[k] !== "") data[k] = Number(b[k]);
    });
    [
      "mealsIncluded",
      "wifiIncluded",
      "acAvailable",
      "hotWater",
      "parkingAvailable",
      "attachedBathroom",
    ].forEach((k) => {
      if (b[k] !== undefined) data[k] = b[k] === true || b[k] === "true";
    });
    if (b.listingStatus) data.listingStatus = b.listingStatus;
    if (b.isVacant !== undefined)
      data.isVacant = b.isVacant === true || b.isVacant === "true";

    const listing = await prisma.listing.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ success: true, data: { listing } });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/listings/:id — deactivate own listing
router.delete("/:id", requireAuth, requireLandlord, async (req, res, next) => {
  try {
    const existing = await prisma.listing.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }
    if (existing.landlordId !== req.user.id) {
      return res
        .status(403)
        .json({ success: false, message: "Not your listing" });
    }
    await prisma.listing.update({
      where: { id: req.params.id },
      data: { listingStatus: "INACTIVE" },
    });
    res.json({
      success: true,
      data: { message: "Listing deactivated" },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/listings/:id/photos — upload photos
router.post(
  "/:id/photos",
  requireAuth,
  requireLandlord,
  upload.array("photos", 8),
  async (req, res, next) => {
    try {
      const listing = await prisma.listing.findUnique({
        where: { id: req.params.id },
      });
      if (!listing || listing.landlordId !== req.user.id) {
        return res
          .status(403)
          .json({ success: false, message: "Not your listing" });
      }
      const existingCount = await prisma.listingPhoto.count({
        where: { listingId: listing.id },
      });
      const files = req.files || [];
      const created = await Promise.all(
        files.map((f, idx) =>
          prisma.listingPhoto.create({
            data: {
              listingId: listing.id,
              photoPath: `/uploads/${f.filename}`,
              isMain: existingCount === 0 && idx === 0,
              order: existingCount + idx,
            },
          })
        )
      );
      res.status(201).json({ success: true, data: { photos: created } });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
