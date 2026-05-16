// Must run after requireAuth. Only LANDLORD accounts may manage listings.
module.exports = function requireLandlord(req, res, next) {
  if (!req.user) {
    return res
      .status(401)
      .json({ success: false, message: "Authentication required" });
  }
  if (req.user.userType !== "LANDLORD") {
    return res.status(403).json({
      success: false,
      message: "Only landlord accounts can perform this action",
    });
  }
  next();
};
