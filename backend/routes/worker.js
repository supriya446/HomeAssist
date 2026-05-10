// backend/routes/worker.js
import express from "express";
import multer from "multer";
import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import Worker from "../models/Worker.js";

import auth from "../middleware/auth.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "secretkey";

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });


// Register Worker - Fixed to match your form fields
router.post("/register", upload.single("profilePic"), async (req, res) => {
  try {
    console.log("Registration request body:", req.body);
    console.log("File:", req.file);
    
    const { firstName, lastName, email, password, contact, address, gender, serviceCategory, experience, location } = req.body;

    // Check if worker already exists
    const existingWorker = await Worker.findOne({ email });
    if (existingWorker) {
      console.log("Email already exists:", email);
      return res.status(400).json({ message: "Email already registered" });
    }

    // Create new worker with all form fields
    const worker = new Worker({
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      email,
      password, // Will be hashed by pre-save hook
      contact,
      address,
      gender,
      services: serviceCategory ? [serviceCategory] : [],
      experience: parseInt(experience) || 0,
      location,
      profilePicture: req.file ? req.file.filename : "",
    });

    await worker.save();
    console.log("Worker saved successfully:", worker.email);

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: worker._id, 
        role: worker.role, 
        email: worker.email,
        firstName: worker.firstName,
        lastName: worker.lastName
      }, 
      JWT_SECRET, 
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      success: true,
      message: "Worker registered successfully",
      token,
      worker: {
        id: worker._id,
        firstName: worker.firstName,
        lastName: worker.lastName,
        email: worker.email,
        role: worker.role,
        services: worker.services,
        experience: worker.experience,
        location: worker.location,
        profilePicture: worker.profilePicture
      }
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ 
      success: false,
      message: "Registration failed", 
      error: err.message 
    });
  }
});


// Worker Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Worker login attempt for:", email);

    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const worker = await Worker.findOne({ email });
    if (!worker) {
      console.log("Worker not found for:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await worker.comparePassword(password);
    if (!isMatch) {
      console.log("Password mismatch for:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: worker._id, role: worker.role, email: worker.email }, JWT_SECRET, { expiresIn: "7d" });

    return res.json({
      message: "Login successful",
      token,
      email: worker.email,
      worker: {
        _id: worker._id,
        name: worker.name,
        email: worker.email,
        services: worker.services,
        experience: worker.experience,
        location: worker.location,
      }
    });
  } catch (err) {
    console.error("Worker login error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Get Worker Profile (Protected)
router.get("/profile", auth, async (req, res) => {
  try {
    const worker = await Worker.findById(req.user.id).select("-password");
    res.json(worker);
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update Worker Profile (Protected)
router.put("/profile", auth, upload.single("profilePic"), async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.profilePicture = req.file.filename;

    const worker = await Worker.findByIdAndUpdate(req.user.id, updates, { new: true }).select("-password");
    res.json(worker);
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// Get all workers (public)
router.get("/all", async (req, res) => {
  try {
    const workers = await Worker.find()
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, workers });
  } catch (err) {
    console.error("Get all workers error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});





// Reset password (no verification code needed)
router.post('/reset-password', async (req, res) => {
  try {
    console.log('Worker reset password request:', req.body);
    
    const { email, newPassword } = req.body;
    
    if (!email || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and new password are required' 
      });
    }
    
    // Find worker by email
    const worker = await Worker.findOne({ email });
    if (!worker) {
      return res.status(404).json({ 
        success: false, 
        message: 'Worker not found with this email' 
      });
    }
    
    console.log('Worker found:', worker.email);
    
    // Update password - pre-save hook will hash it automatically
    worker.password = newPassword;
    await worker.save();
    
    console.log('Worker password updated successfully for:', email);
    
    res.json({ 
      success: true, 
      message: 'Password updated successfully' 
    });
    
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + error.message 
    });
  }
});




export default router;











/*import express from "express";
import multer from "multer";
import jwt from "jsonwebtoken";

import Worker from "../models/Worker.js";
import auth from "../routes/auth.js";

const router = express.Router();

// Multer config for profile image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });


router.post("/register", upload.single("profilePic"), async (req, res) => {
  try {
    const { firstName, lastName, email, password, serviceCategory, experience, location } = req.body;

    const existingWorker = await Worker.findOne({ email });
    if (existingWorker) return res.status(400).json({ message: "Email already registered" });

    const worker = new Worker({
      name: firstName + " " + lastName,
      email,
      password,
      services: serviceCategory ? [serviceCategory] : [],
      experience,
      location,
      profilePicture: req.file ? req.file.filename : "",
    });

    await worker.save();

    const token = jwt.sign({ id: worker._id, role: worker.role }, process.env.JWT_SECRET || "secretkey", { expiresIn: "7d" });

    res.json({ message: "Worker registered successfully", token, role: worker.role, email: worker.email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Worker Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const worker = await Worker.findOne({ email });
    if (!worker) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await worker.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: worker._id, role: worker.role }, process.env.JWT_SECRET || "secretkey", { expiresIn: "7d" });

    res.json({ message: "Login successful", token, worker });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get Worker Profile (Protected)
router.get("/profile", auth, async (req, res) => {
  try {
    const worker = await Worker.findById(req.user.id).select("-password");
    res.json(worker);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update Worker Profile (Protected)
router.put("/profile", auth, upload.single("profilePic"), async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.profilePicture = req.file.filename;

    const worker = await Worker.findByIdAndUpdate(req.user.id, updates, { new: true });
    res.json(worker);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
*/