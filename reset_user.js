const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/user");

dotenv.config();

mongoose
  .connect("mongodb://127.0.0.1:27017/project_db")
  .then(async () => {
    console.log("Connected to MongoDB for password reset...");

    const email = "user1@gmail.com";
    const password = "password123";
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.findOneAndUpdate(
      { email },
      { password: hashedPassword },
      { new: true }
    );

    if (user) {
      console.log(`✅ Password reset for: ${email}`);
    } else {
      console.log(`❌ User not found: ${email}`);
        // Create if not found
        await User.create({
            name: "Test User",
            email,
            password: hashedPassword
        });
        console.log(`✅ User created: ${email}`);
    }

    process.exit();
  })
  .catch((err) => {
    console.error("❌ Reset Error:", err);
    process.exit(1);
  });
