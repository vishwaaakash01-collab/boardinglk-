const express = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../prisma/client");
const upload = require("../middleware/upload");
const { requireAuth } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimit");
const { signToken, cookieOptions } = require("../utils/token");
const { sendRegistrationPending } = require("../services/emailService");

const router = express.Router();

const sanitize = (user) => {
  if (!user) return user;
  const { passwordHash, ...rest } = user;
  return rest;
};

const filePath = (files, field) =>
  files && files[field] && files[field][0]
    ? `/uploads/${files[field][0].filename}`
    : null;

const boarderUploads = upload.fields([
  { name: "nicFrontPhoto", maxCount: 1 },
  { name: "nicBackPhoto", maxCount: 1 },
  { name: "idCardPhoto", maxCount: 1 },
  { name: "selfieWithNic", maxCount: 1 },
]);

const landlordUploads = upload.fields([
  { name: "nicFrontPhoto", maxCount: 1 },
  { name: "nicBackPhoto", maxCount: 1 },
  { name: "selfiePhoto", maxCount: 1 },
]);

router.post("/register-boarder", authLimiter, boarderUploads, async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.fullName || !b.email || !b.password || !b.phone) {
      return res
        .status(400)
        .json({ success: false, message: "Name, email, password and phone are required" });
    }
    if (!b.emergencyName || !b.emergencyPhone || !b.emergencyRelation) {
      return res
        .status(400)
        .json({ success: false, message: "Emergency contact details are required" });
    }
    const existing = await prisma.user.findUnique({ where: { email: b.email } });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(b.password, 12);
    const files = req.files;

    const user = await prisma.user.create({
      data: {
        fullName: b.fullName,
        email: b.email,
        phone: b.phone,
        passwordHash,
        dateOfBirth: b.dateOfBirth ? new Date(b.dateOfBirth) : null,
        permanentAddress: b.permanentAddress || null,
        userType: "BOARDER",
        status: "PENDING",
        boarderProfile: {
          create: {
            boarderType: b.boarderType || "OTHER",
            university: b.university || null,
            studentIdNumber: b.studentIdNumber || null,
            workplaceName: b.workplaceName || null,
            workplaceAddress: b.workplaceAddress || null,
            emergencyName: b.emergencyName,
            emergencyPhone: b.emergencyPhone,
            emergencyRelation: b.emergencyRelation,
            guardianName: b.guardianName || null,
            guardianNic: b.guardianNic || null,
            guardianPhone: b.guardianPhone || null,
            nicFrontPhoto: filePath(files, "nicFrontPhoto"),
            nicBackPhoto: filePath(files, "nicBackPhoto"),
            idCardPhoto: filePath(files, "idCardPhoto"),
            selfieWithNic: filePath(files, "selfieWithNic"),
          },
        },
      },
    });

    sendRegistrationPending(user.email, user.fullName).catch(() => {});

    res.status(201).json({
      success: true,
      data: {
        message:
          "Registration submitted! We will verify your documents within 24 hours.",
        user: sanitize(user),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/register-landlord", authLimiter, landlordUploads, async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.fullName || !b.email || !b.password || !b.phone || !b.nicNumber) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, phone and NIC number are required",
      });
    }
    const existing = await prisma.user.findUnique({ where: { email: b.email } });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(b.password, 12);
    const files = req.files;

    const user = await prisma.user.create({
      data: {
        fullName: b.fullName,
        email: b.email,
        phone: b.phone,
        passwordHash,
        userType: "LANDLORD",
        status: "PENDING",
        landlordProfile: {
          create: {
            nicNumber: b.nicNumber,
            nicFrontPhoto: filePath(files, "nicFrontPhoto"),
            nicBackPhoto: filePath(files, "nicBackPhoto"),
            selfiePhoto: filePath(files, "selfiePhoto"),
          },
        },
      },
    });

    sendRegistrationPending(user.email, user.fullName).catch(() => {});

    res.status(201).json({
      success: true,
      data: {
        message: "Registration submitted! Verification pending.",
        user: sanitize(user),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/login", authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }
    if (user.status === "SUSPENDED" || user.status === "REJECTED") {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.status.toLowerCase()}. Contact support.`,
      });
    }
    const token = signToken(user.id);
    res.cookie("token", token, cookieOptions());
    res.json({ success: true, data: { user: sanitize(user), token } });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", cookieOptions());
  res.json({ success: true, data: { message: "Logged out" } });
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { boarderProfile: true, landlordProfile: true },
    });
    res.json({ success: true, data: { user: sanitize(user) } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
