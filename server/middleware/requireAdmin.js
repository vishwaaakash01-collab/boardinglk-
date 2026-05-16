module.exports = function requireAdmin(req, res, next) {
  if (!req.user || req.user.userType !== "ADMIN") {
    return res
      .status(403)
      .json({ success: false, message: "Admin access required" });
  }
  next();
};
