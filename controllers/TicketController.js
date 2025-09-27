const Ticket = require("../models/Ticket");
const { nanoid } = require("nanoid");
const nodemailer = require("nodemailer");

// Nodemailer transporter using Gmail
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"Ticketing System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`✅ Email sent to ${to}`);
  } catch (err) {
    console.error("❌ Email error:", err);
  }
};

// Get all tickets
exports.getTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find();
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create ticket(s)
exports.createTicket = async (req, res) => {
  const { name, surname, phone, email, competition, quantity = 1 } = req.body;

  try {
    const tickets = [];

    for (let i = 0; i < quantity; i++) {
      const ticketCode = nanoid(8);
      const ticket = new Ticket({
        name,
        surname,
        phone,
        email,
        competition,
        ticketCode,
        paid: true,
      });
      await ticket.save();
      tickets.push(ticketCode);
    }

    // Customer email
    await sendEmail(
      email,
      "Your Ticket Confirmation",
      `<h2>Hi ${name} ${surname},</h2>
       <p>Thanks for booking <strong>${competition}</strong>.</p>
       <p>Your ticket codes:</p>
       <ul>${tickets.map((code) => `<li>${code}</li>`).join("")}</ul>`
    );

    // Admin email
    await sendEmail(
      process.env.EMAIL_USER,
      `New Ticket(s) Booked: ${competition}`,
      `<p>${name} ${surname} (${email}, ${phone}) booked ${quantity} ticket(s) for <strong>${competition}</strong>.</p>
       <p>Ticket Codes:</p>
       <ul>${tickets.map((code) => `<li>${code}</li>`).join("")}</ul>`
    );

    res.status(201).json({ tickets });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};
