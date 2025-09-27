const express = require("express");
const router = express.Router();
const {
  getTickets,
  createTicket,
} = require("../controllers/TicketController");

router.get("/", getTickets);
router.post("/", createTicket);

module.exports = router;
