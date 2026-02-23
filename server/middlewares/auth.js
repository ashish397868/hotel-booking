const jwt = require("jsonwebtoken");
const { User } = require("../models");
require("dotenv").config();

const authenticateUser = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // "Bearer <token>"

    if (!token) {
      return res.status(401).json({ message: "No token provided!" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userid);
    // console.log(user)
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    req.user = user; // Attach user object to request
    next();
  } catch (error) {
    console.error("Authentication Error:", error);
    res.status(401).json({ message: "Invalid token!" });
  }
};

module.exports = authenticateUser;
