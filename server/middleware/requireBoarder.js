// Must run after requireAuth. Only BOARDER accounts may contact landlords.
module.exports = function requireBoarder(req, res, next) {
  if (!req.user) {
    return res
      .status(401)
      .json({ success: false, message: "Please register to contact landlords" });
  }
  if (req.user.userType !== "BOARDER") {
    return res.status(403).json({
      success: false,
      message: "Only boarder accounts can perform this action",
    });
  }
  next();
};
