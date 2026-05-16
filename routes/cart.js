const express = require("express");
const router = express.Router();
const userModel = require("../models/user-model");

// Middleware to ensure user is logged in
const isLoggedIn = require("../middlewares/isLoggedin");

// 🛒 Remove item from cart
router.post("/remove", isLoggedIn, async (req, res) => {
    try {
        let userId = req.session.userId; // ✅ Get userId from session
        if (!userId) {
            console.log("❌ User ID is undefined.");
            return res.status(401).send("User not logged in");
        }

        let { productId } = req.body;
        let user = await userModel.findById(userId);

        if (!user) {
            console.log("❌ User not found in database.");
            return res.status(404).send("User not found");
        }

        // Find and remove only one occurrence of the product
        let index = user.cart.indexOf(productId);
        if (index !== -1) {
            user.cart.splice(index, 1); // ✅ Removes only the first occurrence
            await user.save();
            console.log(`✅ Removed one instance of product ${productId} for user ${userId}`);
        } else {
            console.log(`⚠️ Product ${productId} not found in user's cart.`);
        }

        res.redirect("/cart");
    } catch (error) {
        console.error("❌ Error removing item:", error);
        res.status(500).send("Error removing item");
    }
});

// 🛒 Cart Page - Calculates Bill Correctly
router.get("/cart", isLoggedIn, async function (req, res) {
    console.log("🔍 Checking req.user:", req.user); // Debugging user session

    let user = await userModel.findOne({ email: req.user?.email }).populate("cart");

    if (!user) {
        console.log("❌ User not found in database!");
        return res.status(401).send("User not found");
    }

    console.log("✅ User found:", user.email, "| Cart:", user.cart.length);

    let bill = 0;

    // ✅ Platform fee is only added if there are items in the cart
    if (user.cart.length >= 0) {
        bill = user.cart.reduce((total, item) => total + (Number(item.price) - Number(item.discount)), 0) + 20;
    }

    res.render("cart", { user, bill });
});

router.get("/payment",isLoggedIn, async (req, res) => {
    try {
        let user = await userModel.findOne({ email: req.user?.email }).populate("cart");
        
        if (!user || user.cart.length === 0) {
            req.flash("error", "Your cart is empty!");
            return res.redirect("/cart");
        }

        let totalAmount = user.cart.reduce((total, item) => total + (Number(item.price) - Number(item.discount)), 0) + 20;

        res.render("pay", { user, totalAmount });
    } catch (error) {
        console.error("Error rendering payment page:", error);
        res.redirect("/cart");
    }
});

module.exports = router;