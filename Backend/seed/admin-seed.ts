import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../src/Schemas/User";

dotenv.config();

const URI: string = `mongodb+srv://${process.env.DB_user}:${encodeURIComponent(process.env.DB_password!)}@smart-city.jpsjgvy.mongodb.net/smartcity?retryWrites=true&w=majority`;

console.log("DB_user:", process.env.DB_user);
console.log("DB_password:", process.env.DB_password);
console.log("cwd:", process.cwd());

async function seedAdmin() {
  try {
    await mongoose.connect(URI);

    const existingAdmin = await User.findOne({
      email: "admin@smartcity.com",
    });

    if (existingAdmin) {
      console.log("✅ Admin already exists.");
      process.exit(0);
    }

    const hashedPassword = await User.hashPassword("shyam@2005");

    await User.create({
      name: "City Admin",
      email: "admin@smartcity.com",
      password: hashedPassword,
      role: "admin",
    });

    console.log("✅ Admin created successfully!");
    console.log("Email: admin@smartcity.com");
    console.log("Password: shyam@2005");

    process.exit(0);
  } catch (error) {
    console.error("❌ Failed to seed admin:", error);
    process.exit(1);
  }
}

seedAdmin();
