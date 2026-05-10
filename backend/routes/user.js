import express from "express";
import bcryptjs from "bcryptjs";  // Use bcryptjs
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "secretkey";

router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, contact, address, gender, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ 
      success: false,
      message: "Email already registered" 
    });

    // Create new user - password will be hashed by the pre-save hook
    const newUser = new User({
      firstName,
      lastName,
      email,
      contact,
      address,
      gender,
      password  // This will be hashed automatically
    });

    await newUser.save();
    
    // Create token for auto-login after registration
    const token = jwt.sign(
      { 
        id: newUser._id, 
        role: 'user', 
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName
      }, 
      JWT_SECRET, 
      { expiresIn: "7d" }
    );
    
    res.status(201).json({ 
      success: true,
      message: "User registered successfully!",
      token,
      user: {
        _id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        contact: newUser.contact,
        address: newUser.address
      }
    });
  } catch (err) {
    console.error("❌ Register Error:", err.message);
    res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: err.message 
    });
  }
});

// User Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("User login attempt for:", email);

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: "Email and password required" 
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log("User not found for:", email);
      return res.status(400).json({ 
        success: false,
        message: "Invalid credentials" 
      });
    }

    // Use the comparePassword method from model
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log("Password mismatch for:", email);
      return res.status(400).json({ 
        success: false,
        message: "Invalid credentials" 
      });
    }

    const token = jwt.sign(
      { 
        id: user._id, 
        role: 'user', 
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }, 
      JWT_SECRET, 
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        contact: user.contact,
        address: user.address
      }
    });
  } catch (err) {
    console.error("User login error:", err);
    return res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: err.message 
    });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    console.log('User reset password request:', req.body);
    
    const { email, newPassword } = req.body;
    
    if (!email || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and new password are required' 
      });
    }
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found with this email' 
      });
    }
    
    console.log('User found:', user.email);
    
    // Update the password directly
    // The pre-save hook will automatically hash it
    user.password = newPassword;
    await user.save();
    
    console.log('Password updated successfully for:', email);
    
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