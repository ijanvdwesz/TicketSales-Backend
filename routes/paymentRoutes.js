const express = require("express");
const router = express.Router();
const { initiatePayment, paymentNotify } = require("../controllers/paymentController");

// Initiate payment (mock or real)
router.post("/initiate", initiatePayment);

// PayFast notify callback
router.post("/notify", paymentNotify);

module.exports = router;
