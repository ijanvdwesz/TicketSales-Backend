const Ticket = require("../models/Ticket");
const { nanoid } = require("nanoid");
const nodemailer = require("nodemailer");
const querystring = require("querystring");

// Gmail Nodemailer transporter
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

// 1️⃣ INITIATE PAYMENT (no DB write yet)
exports.initiatePayment = async (req, res) => {
  const { name, surname, phone, email, competition, amount, quantity = 1, mock } = req.body;

  try {
    if (mock) {
      // Create multiple tickets for mock payment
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

      // Send customer email
      await sendEmail(
        email,
        "Your Ticket Confirmation",
        `<h2>Hi ${name},</h2>
         <p>Thanks for booking <strong>${competition}</strong>.</p>
         <p>Your ticket codes:</p>
         <ul>${tickets.map(code => `<li>${code}</li>`).join("")}</ul>`
      );

      // Send admin email
      await sendEmail(
        process.env.EMAIL_USER,
        `New Paid Tickets for ${competition}`,
        `<p>${name} ${surname} (${email}, ${phone}) bought ${quantity} ticket(s) for <strong>${competition}</strong>.</p>
         <p>Ticket Codes:</p>
         <ul>${tickets.map(code => `<li>${code}</li>`).join("")}</ul>`
      );

      return res.json({
        message: "✅ Mock payment successful",
        tickets,
      });
    }

    // Real PayFast redirect (ticket not saved yet)
    const payfastData = {
      merchant_id: process.env.PAYFAST_MERCHANT_ID || "10000100",
      merchant_key: process.env.PAYFAST_MERCHANT_KEY || "46f0cd694581a",
      return_url: "http://localhost:3000/success",
      cancel_url: "http://localhost:3000/cancel",
      notify_url: "http://localhost:5000/api/payment/notify",
      name_first: name,
      email_address: email,
      m_payment_id: Date.now(),
      amount: amount.toFixed(2),
      item_name: competition,
      custom_str1: quantity, // pass quantity to notify
    };

    const query = querystring.stringify(payfastData);
    const payUrl = `https://sandbox.payfast.co.za/eng/process?${query}`;

    res.json({ url: payUrl });
  } catch (err) {
    console.error("❌ Payment initiation failed:", err);
    res.status(500).json({ message: "Payment initiation failed" });
  }
};

// 2️⃣ PAYFAST NOTIFY (called by PayFast after real payment success)
exports.paymentNotify = async (req, res) => {
  try {
    const { name_first, email_address, item_name, custom_str1 } = req.body;
    const quantity = parseInt(custom_str1) || 1;

    const tickets = [];

    for (let i = 0; i < quantity; i++) {
      const ticketCode = nanoid(8);
      const ticket = new Ticket({
        name: name_first,
        email: email_address,
        competition: item_name,
        ticketCode,
        paid: true,
      });
      await ticket.save();
      tickets.push(ticketCode);
    }

    // Customer email
    await sendEmail(
      email_address,
      "Your Ticket Confirmation",
      `<h2>Hi ${name_first},</h2>
       <p>Thanks for booking <strong>${item_name}</strong>.</p>
       <p>Your ticket codes:</p>
       <ul>${tickets.map(code => `<li>${code}</li>`).join("")}</ul>`
    );

    // Admin email
    await sendEmail(
      process.env.EMAIL_USER,
      `New Paid Tickets: ${item_name}`,
      `<p>${name_first} (${email_address}) bought ${quantity} ticket(s) for <strong>${item_name}</strong>.</p>
       <p>Ticket Codes:</p>
       <ul>${tickets.map(code => `<li>${code}</li>`).join("")}</ul>`
    );

    res.status(200).send("OK"); // PayFast expects 200
  } catch (err) {
    console.error("❌ Payment Notify Error:", err);
    res.status(500).send("ERROR");
  }
};
