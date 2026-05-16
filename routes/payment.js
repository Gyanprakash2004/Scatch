const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
    res.render("payment"); // Create views/payment.ejs
});

router.post("/process", (req, res) => {
    res.send("<h2>Payment Successful! 🎉</h2> <a href='/'>Go Back to Home</a>");
});

module.exports = router;
