require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const ticketRoutes = require("./routes/TicketRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const cors = require("cors");

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/tickets", ticketRoutes);
app.use("/api/payment", paymentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
