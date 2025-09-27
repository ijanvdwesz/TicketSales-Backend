require("dotenv").config();
const mongoose = require("mongoose");
const { customAlphabet } = require("nanoid");
const Ticket = require("../models/Ticket"); // adjust path if needed

const nanoid = customAlphabet("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 8);

const firstNames = [
  "Alice","Bob","Charlie","Diana","Evan",
  "Fiona","George","Hannah","Ian","Julia",
  "Kevin","Laura","Mike","Nina","Oscar",
  "Paula","Quentin","Rachel","Steve","Tina",
  "Umar","Victoria","Will","Xena","Yara","Zane"
];

const surnames = [
  "Smith","Johnson","Brown","Taylor","Anderson",
  "Thomas","Jackson","White","Harris","Martin",
  "Thompson","Garcia","Martinez","Robinson","Clark"
];

const randomPhone = () => `+2782${Math.floor(1000000 + Math.random() * 8999999)}`;

const seedTickets = async () => {
  try {
    console.log("🔹 Connecting to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to Atlas");

    console.log("🗑️ Clearing existing tickets...");
    await Ticket.deleteMany({});

    const ticketsData = [];
    for (let i = 0; i < 30; i++) {
      const name = firstNames[Math.floor(Math.random() * firstNames.length)];
      const surname = surnames[Math.floor(Math.random() * surnames.length)];
      ticketsData.push({
        name,
        surname,
        phone: randomPhone(),
        email: `${name.toLowerCase()}.${surname.toLowerCase()}@example.com`,
        competition: "CoolCompetition",
        paid: true,
        ticketCode: nanoid(),
      });
    }

    console.log("🔹 Inserting tickets...");
    const inserted = await Ticket.insertMany(ticketsData);
    console.log(`✅ Inserted ${inserted.length} paid tickets`);

    await mongoose.connection.close();
    console.log("✅ MongoDB connection closed");
  } catch (err) {
    console.error("❌ Error seeding tickets:", err);
    await mongoose.connection.close();
  }
};

seedTickets();
