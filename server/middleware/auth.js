const jwt = require("jsonwebtoken");
const prisma = require("../prisma/client");

function getToken(req) {
  if (req.cookies && req.cookies.token) return req.cookies.token;
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) return header.slice(7);
  return null;
}

// Hard auth: 401 if no/invalid token.
async function requireAuth(req, res, next) {
  try {
    const token = getToken(req);
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Please register to contact landlords" });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid session" });
    }
    delete user.passwordHash;
    req.user = user;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired session" });
  }
}

// Soft auth: attach req.user if a valid token exists, otherwise continue.
async function optionalAuth(req, res, next) {
  try {
    const token = getToken(req);
    if (!token) return next();
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (user) {
      delete user.passwordHash;
      req.user = user;
    }
  } catch (_err) {
    // ignore — treated as anonymous
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
