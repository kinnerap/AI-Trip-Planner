const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/user");
const Admin = require("./models/admin");

dotenv.config();

mongoose
  .connect("mongodb://127.0.0.1:27017/project_db")
  .then(async () => {
    console.log("Connected to MongoDB for seeding...");

    // 1. Create Default Admin
    const adminEmail = "admin@gmail.com";
    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await Admin.create({
        name: "Super Admin",
        email: adminEmail,
        password: hashedPassword
      });
      console.log(`✅ Admin created: ${adminEmail} / admin123`);
    } else {
      console.log("ℹ️ Admin already exists.");
    }

    // 2. Create Default User
    const userEmail = "user1@gmail.com";
    const existingUser = await User.findOne({ email: userEmail });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash("password123", 10);
      await User.create({
        name: "Test User",
        email: userEmail,
        password: hashedPassword
      });
      console.log(`✅ User created: ${userEmail} / password123`);
    } else {
      console.log("ℹ️ User already exists.");
    }

    process.exit();
  })
  .catch((err) => {
    console.error("❌ Seeding Error:", err);
    process.exit(1);
  });
