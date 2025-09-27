const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
  name: { type: String, required: true },
  surname: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  competition: { type: String, required: true },
  purchaseDate: { type: Date, default: Date.now },
  paid: { type: Boolean, default: false },
  ticketCode: { type: String, unique: true },
});

module.exports = mongoose.model("Ticket", ticketSchema);
