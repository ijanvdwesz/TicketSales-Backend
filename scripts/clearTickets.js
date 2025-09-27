// scripts/clearTickets.js
require("dotenv").config();
const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const connectDB = require("../config/db");

connectDB();

async function clearTickets() {
  try {
    await Ticket.deleteMany({});
    console.log("✅ All tickets cleared");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

clearTickets();
