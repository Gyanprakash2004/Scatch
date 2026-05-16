const express = require("express");
const router = express.Router();
const isLoggedin = require("../middlewares/isLoggedin");
const productModel = require("../models/product-model");
const userModel = require("../models/user-model");

router.get("/", function(req,res){
    let error = req.flash("error");
    res.render("index", {error, isLoggedin: false});
});

router.get("/shop",isLoggedin, async function(req,res){
    let products = await productModel.find();
    let success = req.flash("success")
    res.render("shop" , {products, success});
});

router.get("/cart", isLoggedin, async function(req, res) {
    // console.log("🔍 Checking req.user:", req.user); // Debugging user session

    let user = await userModel.findOne({ email: req.user?.email }).populate("cart");

    if (!user) {
        console.log("❌ User not found in database!");
        return res.status(401).send("User not found");
    }

    // console.log("✅ User found:", user.email, "| Cart:", user.cart.length);

    let bill = 0;
    if (user.cart.length > 0) {
        bill = (Number(user.cart[0].price) + 20) - Number(user.cart[0].discount);  
    }  

    res.render("cart", { user, bill });
});


router.get("/addtocart/:productid",isLoggedin, async function(req,res){
    let user = await userModel.findOne({email: req.user.email});
    user.cart.push(req.params.productid);
    await user.save();
    req.flash("success", "Added to cart");
    res.redirect("/shop")
});

router.get("/logout",isLoggedin, function(req,res){
    res.clearCookie("token"); 
    res.render("/");
});

router.get("/account", isLoggedin, async function(req, res) {
    try {
        let user = await userModel.findOne({ email: req.user.email }).populate("orders");
        res.render("account", { user, orders: user.orders });
    } catch (err) {
        console.error("Error fetching user data:", err);
        res.redirect("/shop");  // If error, redirect user to shop
    }
});

router.post('/remove', async (req, res) => {
    try {
        const userId = req.session.userId;  // Make sure session contains user ID
        const productId = req.body.productId; // Get the product ID from the request

        if (!userId) {
            return res.status(401).send('User not logged in');
        }

        // Remove the item from the cart
        await userModel.findByIdAndUpdate(userId, { $pull: { cart: productId } });

        res.redirect('/cart'); // Redirect back to the cart page
    } catch (error) {
        console.error(error);
        res.status(500).send('Error removing item');
    }
});

router.get("/pay", isLoggedin, async (req, res) => {
    try {
        let user = await userModel.findOne({ email: req.user.email }).populate("cart");

        if (!user) {
            req.flash("error", "User not found!");
            return res.redirect("/shop");
        }

        let totalAmount = 0;
        let totalDiscount = 0;
        let platformFee = 20; // Fixed platform fee

        user.cart.forEach((item) => {
            totalAmount += Number(item.price);
            totalDiscount += Number(item.discount);
        });

        let finalTotal = totalAmount - totalDiscount + platformFee;

        res.render("payment", { totalAmount, totalDiscount, finalTotal });
    } catch (error) {
        console.error("Error fetching payment details:", error);
        res.redirect("/cart");
    }
});


module.exports = router;