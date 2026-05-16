const express = require("express");
const prisma = require("../prisma/client");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Plan pricing (LKR). Boarders pay to contact unlimited boardings;
// landlords pay to unlock map visibility / extra listings.
const PLANS = {
  BOARDER: { amount: 500, label: "Boarder Unlimited Contact" },
  LANDLORD: { amount: 1000, label: "Landlord Premium" },
  ADMIN: { amount: 0, label: "Admin" },
};

router.get("/plan", requireAuth, (req, res) => {
  const plan = PLANS[req.user.userType] || PLANS.BOARDER;
  res.json({
    success: true,
    data: { ...plan, hasPaid: req.user.hasPaid },
  });
});

// Mock checkout — in a real system this would integrate a payment gateway.
router.post("/checkout", requireAuth, async (req, res, next) => {
  try {
    if (req.user.hasPaid) {
      return res.json({
        success: true,
        data: { message: "You already have an active plan.", hasPaid: true },
      });
    }
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { hasPaid: true, paidAt: new Date() },
    });
    const { passwordHash, ...safe } = user;
    res.json({
      success: true,
      data: {
        message: "Payment successful. Your plan is now active.",
        user: safe,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
