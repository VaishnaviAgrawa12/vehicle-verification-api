
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      status: 401,
      message: "No token provided or invalid format",
      result: null,
    });
  }

  const token = authHeader.split(" ")[1];
// console.log("Auth Header:", authHeader);
// console.log("Token:", token);
// console.log("JWT_SECRET:", process.env.JWT_SECRET);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user info to request object
    next(); // Continue to protected route
  } catch (error) {
    return res.status(403).json({
      status: 403,
      message: "Invalid or expired token",
      result: null,
    });
  }
};



module.exports = authMiddleware;
