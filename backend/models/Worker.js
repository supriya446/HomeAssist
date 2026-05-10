import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const WorkerSchema = new mongoose.Schema({
  firstName: { 
    type: String, 
    required: true,
    trim: true 
  },
  lastName: { 
    type: String, 
    required: true,
    trim: true 
  },
  name: { 
    type: String,
    trim: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    trim: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  contact: { 
    type: String,
    trim: true 
  },
  address: { 
    type: String,
    trim: true 
  },
  gender: { 
    type: String,
    enum: ['Male', 'Female', 'Other']
  },
  services: {
    type: [String],
    default: [],
    enum: ['Cleaning', 'Plumbing', 'Electrical', 'Painting', 'Carpentry', 'Appliance Repair']
  },
  experience: { 
    type: Number,
    default: 0,
    min: 0
  },
  location: { 
    type: String,
    trim: true 
  },
  profilePicture: { 
    type: String,
    default: ''
  },
  role: { 
    type: String, 
    default: "worker",
    enum: ['worker', 'admin']
  },
  // Rating system
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
    set: v => parseFloat(v.toFixed(1))
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  totalJobsCompleted: {
    type: Number,
    default: 0
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    default: '',
    trim: true,
    maxlength: 500
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamps before saving
WorkerSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Set name from firstName and lastName if not provided
  if (!this.name && this.firstName && this.lastName) {
    this.name = `${this.firstName} ${this.lastName}`;
  }
  
  next();
});

// Encrypt password before saving
WorkerSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password helper method
WorkerSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw error;
  }
};

// Method to add earnings (called when worker enters amount)
WorkerSchema.methods.addEarnings = async function(amount) {
  this.totalEarnings += amount;
  this.totalJobsCompleted += 1;
  await this.save();
};

// JSON transformation to remove sensitive data
WorkerSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

export default mongoose.model("Worker", WorkerSchema);

