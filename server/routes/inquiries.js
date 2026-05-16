const express = require("express");
const prisma = require("../prisma/client");
const { requireAuth } = require("../middleware/auth");
const requireBoarder = require("../middleware/requireBoarder");
const { containsContactInfo } = require("../services/contentFilter");

const router = express.Router();

// POST /api/inquiries — boarder only, must be logged in
router.post("/", requireAuth, requireBoarder, async (req, res, next) => {
  try {
    const { listingId, message } = req.body;
    if (!listingId) {
      return res
        .status(400)
        .json({ success: false, message: "listingId is required" });
    }
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }

    let inquiry = await prisma.inquiry.findFirst({
      where: { listingId, boarderId: req.user.id },
    });

    // Free plan: a registered boarder may contact only ONE boarding.
    // Contacting additional boardings requires payment.
    if (!inquiry && !req.user.hasPaid) {
      const existingCount = await prisma.inquiry.count({
        where: { boarderId: req.user.id },
      });
      if (existingCount >= 1) {
        return res.status(402).json({
          success: false,
          message:
            "Free plan lets you contact only 1 boarding. Make a payment to unlock unlimited contacts.",
          code: "PAYMENT_REQUIRED",
        });
      }
    }

    if (message) {
      const check = containsContactInfo(message);
      if (check.blocked) {
        return res
          .status(400)
          .json({ success: false, message: check.reason });
      }
    }

    if (!inquiry) {
      inquiry = await prisma.inquiry.create({
        data: { listingId, boarderId: req.user.id, status: "ACTIVE" },
      });
    }

    if (message) {
      await prisma.message.create({
        data: {
          inquiryId: inquiry.id,
          senderId: req.user.id,
          receiverId: listing.landlordId,
          content: message,
        },
      });
    }

    res.status(201).json({ success: true, data: { inquiry } });
  } catch (err) {
    next(err);
  }
});

// GET /api/inquiries — current user's inquiries (boarder or landlord)
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const isLandlord = req.user.userType === "LANDLORD";
    const inquiries = await prisma.inquiry.findMany({
      where: isLandlord
        ? { listing: { landlordId: req.user.id } }
        : { boarderId: req.user.id },
      include: {
        listing: {
          select: { id: true, title: true, city: true, landlordId: true },
        },
        boarder: { select: { id: true, fullName: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: { inquiries } });
  } catch (err) {
    next(err);
  }
});

async function assertParticipant(inquiryId, userId) {
  const inquiry = await prisma.inquiry.findUnique({
    where: { id: inquiryId },
    include: { listing: { select: { landlordId: true } } },
  });
  if (!inquiry) return { error: 404 };
  const isParticipant =
    inquiry.boarderId === userId || inquiry.listing.landlordId === userId;
  if (!isParticipant) return { error: 403 };
  return { inquiry };
}

// GET /api/inquiries/:id/messages
router.get("/:id/messages", requireAuth, async (req, res, next) => {
  try {
    const { inquiry, error } = await assertParticipant(
      req.params.id,
      req.user.id
    );
    if (error === 404)
      return res
        .status(404)
        .json({ success: false, message: "Inquiry not found" });
    if (error === 403)
      return res.status(403).json({ success: false, message: "Forbidden" });

    const messages = await prisma.message.findMany({
      where: { inquiryId: inquiry.id },
      orderBy: { createdAt: "asc" },
    });
    await prisma.message.updateMany({
      where: { inquiryId: inquiry.id, receiverId: req.user.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true, data: { messages } });
  } catch (err) {
    next(err);
  }
});

// POST /api/inquiries/:id/messages
router.post("/:id/messages", requireAuth, async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Message content is required" });
    }
    const check = containsContactInfo(content);
    if (check.blocked) {
      return res.status(400).json({ success: false, message: check.reason });
    }
    const { inquiry, error } = await assertParticipant(
      req.params.id,
      req.user.id
    );
    if (error === 404)
      return res
        .status(404)
        .json({ success: false, message: "Inquiry not found" });
    if (error === 403)
      return res.status(403).json({ success: false, message: "Forbidden" });

    const receiverId =
      inquiry.boarderId === req.user.id
        ? inquiry.listing.landlordId
        : inquiry.boarderId;

    const message = await prisma.message.create({
      data: {
        inquiryId: inquiry.id,
        senderId: req.user.id,
        receiverId,
        content: content.trim(),
      },
    });
    res.status(201).json({ success: true, data: { message } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
