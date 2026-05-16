const express = require("express");
const prisma = require("../prisma/client");
const { requireAuth } = require("../middleware/auth");
const { buildAgreementPDF } = require("../services/pdfGenerator");

const router = express.Router();

// POST /api/agreements — generate agreement record
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.listingId || !b.landlordName || !b.boarderName || !b.startDate) {
      return res.status(400).json({
        success: false,
        message:
          "listingId, landlordName, boarderName and startDate are required",
      });
    }
    const listing = await prisma.listing.findUnique({
      where: { id: b.listingId },
    });
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }

    const agreement = await prisma.agreement.create({
      data: {
        listingId: b.listingId,
        landlordName: b.landlordName,
        landlordNic: b.landlordNic || "",
        landlordAddress: b.landlordAddress || listing.address,
        landlordPhone: b.landlordPhone || "",
        boarderName: b.boarderName,
        boarderNic: b.boarderNic || "",
        boarderUniversity: b.boarderUniversity || null,
        boarderGuardian: b.boarderGuardian || null,
        monthlyRent: Number(b.monthlyRent || listing.monthlyRent),
        advanceAmount: Number(
          b.advanceAmount || listing.monthlyRent * listing.advanceMonths
        ),
        startDate: new Date(b.startDate),
        noticePeriodDays: Number(b.noticePeriodDays || 30),
        mealsIncluded:
          b.mealsIncluded === true || b.mealsIncluded === "true" ||
          listing.mealsIncluded,
        wifiIncluded:
          b.wifiIncluded === true || b.wifiIncluded === "true" ||
          listing.wifiIncluded,
        additionalTerms: b.additionalTerms || null,
      },
    });
    res.status(201).json({ success: true, data: { agreement } });
  } catch (err) {
    next(err);
  }
});

async function streamPDF(req, res, next, inline) {
  try {
    const agreement = await prisma.agreement.findUnique({
      where: { id: req.params.id },
      include: { listing: true },
    });
    if (!agreement) {
      return res
        .status(404)
        .json({ success: false, message: "Agreement not found" });
    }
    const filename = `agreement-${agreement.agreementNumber}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `${inline ? "inline" : "attachment"}; filename="${filename}"`
    );
    const doc = buildAgreementPDF(agreement, agreement.listing);
    doc.pipe(res);
    doc.end();
  } catch (err) {
    next(err);
  }
}

// GET /api/agreements/:id/pdf — download
router.get("/:id/pdf", requireAuth, (req, res, next) =>
  streamPDF(req, res, next, false)
);

// GET /api/agreements/:id/preview — inline
router.get("/:id/preview", requireAuth, (req, res, next) =>
  streamPDF(req, res, next, true)
);

module.exports = router;
