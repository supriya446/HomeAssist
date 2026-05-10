import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Worker from "../models/Worker.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "secretkey";

// Unified Login route (for both users and workers)
router.post("/login", async (req, res) => {
  try {
    const { email, password, type } = req.body; // Optional type parameter

    console.log("Login attempt for:", email, "Type preference:", type);

    let user = null;
    let role = null;

    // If type is specified, search in that collection only
    if (type === "worker") {
      user = await Worker.findOne({ email });
      role = "worker";
    } else if (type === "user") {
      user = await User.findOne({ email });
      role = "user";
    } else {
      // If no type specified, search in both
      user = await User.findOne({ email });
      if (user) {
        role = "user";
      } else {
        user = await Worker.findOne({ email });
        if (user) {
          role = "worker";
        }
      }
    }

    if (!user) {
      console.log("User not found with email:", email);
      return res.status(400).json({ 
        success: false,
        message: "Invalid email or password" 
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("Password mismatch for:", email);
      return res.status(400).json({ 
        success: false,
        message: "Invalid email or password" 
      });
    }

    // Prepare user data for token
    const userData = {
      id: user._id,
      email: user.email,
      role: role,
    };

    // Add additional fields based on role
    if (role === "worker") {
      userData.firstName = user.firstName || user.name?.split(' ')[0];
      userData.lastName = user.lastName || user.name?.split(' ')[1];
      userData.services = user.services;
      userData.experience = user.experience;
      userData.location = user.location;
    } else if (role === "user") {
      userData.firstName = user.firstName;
      userData.lastName = user.lastName;
      userData.contact = user.contact;
      userData.address = user.address;
    }

    // Generate JWT token
    const token = jwt.sign(userData, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      success: true,
      message: "Login successful",
      token,
      role,
      user: userData
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: err.message 
    });
  }
});

export default router;

/*
import express from "express";
import bcrypt from "bcryptjs"; // ✅ must match Worker.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Worker from "../models/Worker.js";

const router = express.Router();

// Login route (for both users and workers)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    let user = await User.findOne({ email });
    let role = "user";

    if (!user) {
      user = await Worker.findOne({ email });
      role = "worker";
    }

    if (!user) return res.status(400).json({ message: "Invalid credentials!" });

    // Compare password using bcryptjs
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials!" });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role, email: user.email },
      process.env.JWT_SECRET || "secretkey",
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      email: user.email,
      role
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;

*/

/*import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// 🔹 Login for both users & workers
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // find user or worker
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User/Worker not found!" });

    // compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials!" });

    // create JWT token (with role)
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // send response with role
    res.json({
      message: "Login successful",
      token,
      role: user.role,   // 🔹 "user" OR "worker"
      name: user.name,
    });
  } catch (err) {
    res.status(500).json({ message: "Error logging in", error: err.message });
  }
});

export default router;

*/