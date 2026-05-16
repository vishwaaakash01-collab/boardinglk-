const express = require("express");
const prisma = require("../prisma/client");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const universities = await prisma.university.findMany({
      orderBy: { name: "asc" },
    });
    res.json({ success: true, data: { universities } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
