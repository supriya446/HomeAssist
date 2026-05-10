import express from "express";
import Booking from "../models/Booking.js";
import Worker from "../models/Worker.js";
import User from "../models/User.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Create a new booking (User only)
router.post("/", auth, async (req, res) => {
  try {
    console.log("Booking creation request:", req.body);
    console.log("User making request:", req.user);
    
    const { workerId, serviceType, description, address, date, time, contactNumber } = req.body;
    
    // Check if user is a regular user
    if (req.user.role !== 'user') {
      return res.status(403).json({ success: false, message: "Only users can create bookings" });
    }

    // Check if worker exists
    const worker = await Worker.findById(workerId);
    if (!worker) {
      return res.status(404).json({ success: false, message: "Worker not found" });
    }

    // Check if worker provides this service
    if (!worker.services.includes(serviceType)) {
      return res.status(400).json({ success: false, message: "Worker doesn't provide this service" });
    }

    // Create booking object WITHOUT customerReview
    const bookingData = {
      userId: req.user.id,
      workerId,
      serviceType,
      description,
      address,
      date: new Date(date),
      time,
      contactNumber,
      status: 'pending'
      // Don't include customerReview here
    };

    // Create and save booking
    const booking = new Booking(bookingData);
    await booking.save();
    console.log("Booking saved:", booking._id);

    // Populate user and worker details for response
    const populatedBooking = await Booking.findById(booking._id)
      .populate('userId', 'firstName lastName email contact')
      .populate('workerId', 'name email services location experience profilePicture');

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking: populatedBooking
    });
  } catch (err) {
    console.error("Booking creation error:", err);
    
    // Provide more specific error message
    let errorMessage = "Server error";
    if (err.message.includes('customerReview.rating')) {
      errorMessage = "Database validation error. Please contact admin to fix booking schema.";
      console.error("SCHEMA ERROR: Booking model needs customerReview.rating validation fix!");
    }
    
    res.status(500).json({ 
      success: false, 
      message: errorMessage, 
      error: err.message 
    });
  }
});

// Get bookings for user
router.get("/user", auth, async (req, res) => {
  try {
    console.log("Getting bookings for user:", req.user.id);
    
    if (req.user.role !== 'user') {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const bookings = await Booking.find({ userId: req.user.id })
      .populate('workerId', 'name email services location experience profilePicture')
      .sort({ createdAt: -1 });

    console.log(`Found ${bookings.length} bookings for user`);
    res.json({ success: true, bookings });
  } catch (err) {
    console.error("Get user bookings error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get bookings for worker
router.get("/worker", auth, async (req, res) => {
  try {
    console.log("Getting bookings for worker:", req.user.id);
    
    if (req.user.role !== 'worker') {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const bookings = await Booking.find({ workerId: req.user.id })
      .populate('userId', 'firstName lastName email contact')
      .sort({ createdAt: -1 });

    console.log(`Found ${bookings.length} bookings for worker`);
    res.json({ success: true, bookings });
  } catch (err) {
    console.error("Get worker bookings error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Update booking status (Worker only - accept/reject/complete)
router.put("/:id/status", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, amount } = req.body;

    console.log(`Updating booking ${id} status to ${status}`, { amount });

    if (req.user.role !== 'worker') {
      return res.status(403).json({ success: false, message: "Only workers can update booking status" });
    }

    // Validate status
    if (!['accepted', 'rejected', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Check if worker owns this booking
    if (booking.workerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized to update this booking" });
    }

    // If marking as completed, require amount
    if (status === 'completed') {
      if (!amount || isNaN(amount) || amount <= 0) {
        return res.status(400).json({ success: false, message: "Please enter a valid amount for completed service" });
      }
      
      booking.amount = parseFloat(amount);
      
      // Update worker's total earnings and completed jobs count
      try {
        const worker = await Worker.findById(req.user.id);
        if (worker) {
          worker.totalEarnings = (worker.totalEarnings || 0) + parseFloat(amount);
          worker.totalJobsCompleted = (worker.totalJobsCompleted || 0) + 1;
          await worker.save();
          console.log(`Updated worker ${req.user.id} earnings: ${worker.totalEarnings}`);
        }
      } catch (workerErr) {
        console.error("Error updating worker earnings:", workerErr);
        // Continue with booking update even if worker update fails
      }
    }

    // Update booking status
    booking.status = status;
    await booking.save();

    console.log(`Booking ${id} updated to ${status} with amount: ${booking.amount}`);

    // Populate user details for response
    const updatedBooking = await Booking.findById(id)
      .populate('userId', 'firstName lastName email contact');

    res.json({
      success: true,
      message: `Booking ${status} successfully`,
      booking: updatedBooking
    });
  } catch (err) {
    console.error("Update booking status error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// Add customer review for completed booking
router.post("/:id/review", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    console.log(`Review request for booking ${id}:`, { rating, comment });

    if (req.user.role !== 'user') {
      return res.status(403).json({ success: false, message: "Only users can submit reviews" });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Check if user owns this booking
    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized to review this booking" });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({ success: false, message: "Only completed bookings can be reviewed" });
    }

    // Check if already reviewed
    if (booking.customerReview && booking.customerReview.rating > 0) {
      return res.status(400).json({ success: false, message: "You have already reviewed this booking" });
    }

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }

    // Update booking review
    booking.customerReview = {
      rating: parseFloat(rating),
      comment: comment || '',
      reviewDate: new Date()
    };
    
    await booking.save();

    // Update worker's average rating
    try {
      await updateWorkerRating(booking.workerId);
    } catch (ratingErr) {
      console.error("Error updating worker rating:", ratingErr);
      // Continue even if rating update fails
    }

    console.log(`Review added for booking ${id}: ${rating} stars`);

    // Return populated booking
    const updatedBooking = await Booking.findById(id)
      .populate('workerId', 'name email services location experience profilePicture');

    res.json({
      success: true,
      message: "Review submitted successfully",
      booking: updatedBooking
    });
  } catch (err) {
    console.error("Submit review error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// Helper function to update worker rating
async function updateWorkerRating(workerId) {
  try {
    const reviews = await Booking.find({ 
      workerId,
      'customerReview.rating': { $gt: 0 }
    });

    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, booking) => sum + booking.customerReview.rating, 0);
      const averageRating = totalRating / reviews.length;

      await Worker.findByIdAndUpdate(workerId, {
        averageRating: parseFloat(averageRating.toFixed(1)),
        totalReviews: reviews.length
      });
      
      console.log(`Updated worker ${workerId} rating to ${averageRating.toFixed(1)} from ${reviews.length} reviews`);
    }
  } catch (err) {
    console.error("Error updating worker rating:", err);
    throw err;
  }
}

// Get reviews for a worker
router.get("/worker/:id/reviews", async (req, res) => {
  try {
    const { id } = req.params;
    
    const reviews = await Booking.find({ 
      workerId: id,
      'customerReview.rating': { $gt: 0 }
    })
    .populate('userId', 'firstName lastName')
    .select('customerReview serviceType createdAt')
    .sort({ 'customerReview.reviewDate': -1 })
    .limit(10);

    // Calculate average rating
    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0 
      ? reviews.reduce((sum, review) => sum + review.customerReview.rating, 0) / totalReviews
      : 0;

    res.json({
      success: true,
      reviews,
      totalReviews,
      averageRating: parseFloat(averageRating.toFixed(1))
    });
  } catch (err) {
    console.error("Get reviews error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// Get worker details with reviews
router.get("/worker/:id/details", async (req, res) => {
  try {
    const { id } = req.params;
    
    const worker = await Worker.findById(id).select('-password');
    if (!worker) {
      return res.status(404).json({ success: false, message: "Worker not found" });
    }

    // Get worker's completed bookings count
    const completedCount = await Booking.countDocuments({ 
      workerId: id, 
      status: 'completed' 
    });

    // Get reviews
    const reviewsData = await getWorkerReviews(id);

    res.json({
      success: true,
      worker,
      completedJobs: completedCount,
      reviews: reviewsData.reviews,
      totalReviews: reviewsData.totalReviews,
      averageRating: reviewsData.averageRating || worker.averageRating || 4.0
    });
  } catch (err) {
    console.error("Get worker details error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// Helper function to get worker reviews
async function getWorkerReviews(workerId) {
  const reviews = await Booking.find({ 
    workerId,
    'customerReview.rating': { $gt: 0 }
  })
  .populate('userId', 'firstName lastName')
  .select('customerReview serviceType createdAt')
  .sort({ 'customerReview.reviewDate': -1 })
  .limit(10);

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 
    ? reviews.reduce((sum, review) => sum + review.customerReview.rating, 0) / totalReviews
    : 0;

  return {
    reviews,
    totalReviews,
    averageRating: parseFloat(averageRating.toFixed(1))
  };
}

// User cancel booking
router.put("/:id/cancel", auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role !== 'user') {
      return res.status(403).json({ success: false, message: "Only users can cancel bookings" });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Check if user owns this booking
    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized to cancel this booking" });
    }

    // Only allow cancellation if booking is pending or accepted
    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: "Cannot cancel a booking with current status" });
    }

    // Update booking status
    booking.status = 'cancelled';
    await booking.save();

    res.json({
      success: true,
      message: "Booking cancelled successfully",
      booking
    });
  } catch (err) {
    console.error("Cancel booking error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// Get workers by service type and location
router.get("/workers/search", async (req, res) => {
  try {
    const { service, location } = req.query;
    
    let query = {};
    
    if (service) {
      query.services = service;
    }
    
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const workers = await Worker.find(query)
      .select('-password')
      .sort({ averageRating: -1, experience: -1 });

    res.json({ success: true, workers });
  } catch (err) {
    console.error("Search workers error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
});

// TEMPORARY FIX: Emergency endpoint to bypass validation
router.post("/create-fix", auth, async (req, res) => {
  try {
    console.log("Emergency booking creation:", req.body);
    
    const { workerId, serviceType, description, address, date, time, contactNumber } = req.body;
    
    if (req.user.role !== 'user') {
      return res.status(403).json({ success: false, message: "Only users can create bookings" });
    }

    const worker = await Worker.findById(workerId);
    if (!worker) {
      return res.status(404).json({ success: false, message: "Worker not found" });
    }

    if (!worker.services.includes(serviceType)) {
      return res.status(400).json({ success: false, message: "Worker doesn't provide this service" });
    }

    // Create booking using direct insert to bypass Mongoose validation
    const bookingData = {
      userId: req.user.id,
      workerId,
      serviceType,
      description,
      address,
      date: new Date(date),
      time,
      contactNumber,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Direct MongoDB insert
    const result = await Booking.collection.insertOne(bookingData);
    
    // Fetch the created booking
    const booking = await Booking.findById(result.insertedId)
      .populate('userId', 'firstName lastName email contact')
      .populate('workerId', 'name email services location experience profilePicture');

    res.status(201).json({
      success: true,
      message: "Booking created successfully (using emergency fix)",
      booking
    });
  } catch (err) {
    console.error("Emergency booking creation error:", err);
    res.status(500).json({ 
      success: false, 
      message: "Emergency booking failed", 
      error: err.message 
    });
  }
});

export default router;