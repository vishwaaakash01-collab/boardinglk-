const express = require("express");
const prisma = require("../prisma/client");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const saved = await prisma.savedListing.findMany({
      where: { userId: req.user.id },
      include: {
        listing: {
          include: {
            photos: { orderBy: { order: "asc" } },
            university: true,
            reviews: true,
          },
        },
      },
      orderBy: { savedAt: "desc" },
    });
    res.json({ success: true, data: { saved } });
  } catch (err) {
    next(err);
  }
});

router.post("/:listingId", requireAuth, async (req, res, next) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: req.params.listingId },
    });
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }
    const saved = await prisma.savedListing.upsert({
      where: {
        userId_listingId: {
          userId: req.user.id,
          listingId: req.params.listingId,
        },
      },
      create: { userId: req.user.id, listingId: req.params.listingId },
      update: {},
    });
    res.status(201).json({ success: true, data: { saved } });
  } catch (err) {
    next(err);
  }
});

router.delete("/:listingId", requireAuth, async (req, res, next) => {
  try {
    await prisma.savedListing.deleteMany({
      where: { userId: req.user.id, listingId: req.params.listingId },
    });
    res.json({ success: true, data: { message: "Removed from saved" } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
