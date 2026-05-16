const express = require("express");
const prisma = require("../prisma/client");
const { requireAuth } = require("../middleware/auth");

// Mounted at /api so paths are /api/listings/:id/reviews
const router = express.Router();

// GET /api/listings/:id/reviews — public
router.get("/listings/:id/reviews", async (req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { listingId: req.params.id },
      include: { reviewer: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: { reviews } });
  } catch (err) {
    next(err);
  }
});

// POST /api/listings/:id/reviews — logged-in users only
router.post("/listings/:id/reviews", requireAuth, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const r = Number(rating);
    if (!r || r < 1 || r > 5) {
      return res
        .status(400)
        .json({ success: false, message: "Rating must be between 1 and 5" });
    }
    if (!comment || !comment.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Comment is required" });
    }
    const listing = await prisma.listing.findUnique({
      where: { id: req.params.id },
    });
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }

    // Verified badge if the reviewer had an inquiry on this listing
    const hadInquiry = await prisma.inquiry.findFirst({
      where: { listingId: listing.id, boarderId: req.user.id },
    });

    const review = await prisma.review.create({
      data: {
        listingId: listing.id,
        reviewerId: req.user.id,
        rating: r,
        comment: comment.trim(),
        isVerified: Boolean(hadInquiry),
      },
      include: { reviewer: { select: { fullName: true } } },
    });
    res.status(201).json({ success: true, data: { review } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
