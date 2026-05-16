const express = require("express");
const router = express.Router();
const multer = require("multer");
const isLoggedin = require("../middlewares/isLoggedin");
const userModel = require("../models/user-model");
const feedbackModel = require("../models/feedback-model");

// ✅ Use MemoryStorage for image uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// ✅ Route to render "My Account" page
router.get("/", isLoggedin, async function (req, res) {
    try {
        let user = await userModel.findOne({ email: req.user.email }).populate("orders");
        let feedbacks = await feedbackModel.find({ user: req.user._id }) || [];  // ✅ Ensure feedbacks is an array

        res.render("account", { user, orders: user.orders, feedbacks }); // ✅ Pass feedbacks to EJS
    } catch (err) {
        console.error("Error fetching user data:", err);
        res.redirect("/shop");
    }
});

// ✅ Route to handle feedback submission (with image upload)
router.post("/submit-feedback", upload.single("image"), isLoggedin, async function (req, res) {
    try {
        const { rating, comment } = req.body;
        const imageBuffer = req.file ? req.file.buffer.toString("base64") : null; // Convert image to Base64

        const feedback = new feedbackModel({
            user: req.user._id,
            rating,
            comment,
            image: imageBuffer, // Store Base64 image
        });

        await feedback.save();
        req.flash("success", "Feedback submitted successfully!");
        res.redirect("/account");
    } catch (err) {
        console.error("Error submitting feedback:", err);
        res.redirect("/account");
    }
});


module.exports = router;
