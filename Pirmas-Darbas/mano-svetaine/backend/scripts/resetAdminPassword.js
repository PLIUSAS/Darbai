require("dotenv").config();

const mongoose = require("mongoose");
const readlineSync = require("readline-sync");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const User = require("../models/Users");

const resetAdminPassword = async () => {
  try {
    console.log("\n=== ADMIN SLAPTAŽODŽIO ATNAUJINIMAS ===\n");

    await connectDB();

    const admin = await User.findOne({
      email: "laurynas1219@gmail.com",
      role: "admin",
    });
    if (!admin) {
      throw new Error("Administratoriaus paskyra nerasta.");
    }
    const password = readlineSync.question("Naujas slaptazodis: ", {
      hideEchoBack: true,
    });
    const confirmPassword = readlineSync.question("Pakartokite slaptazodi: ", {
      hideEchoBack: true,
    });
    if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
      throw new Error(
        "Slaptazodis turi buti bent 12 simboliu ir nevirsyti 72 baitu.",
      );
    }
    if (password !== confirmPassword) {
      throw new Error("Slaptazodziai nesutampa.");
    }
    const hashedPassword = await bcrypt.hash(password, 12);

    admin.password = hashedPassword;
    await admin.save();
    console.log("\nAdministratoriaus slaptazodis sekmingai atnaujintas!");
    console.log("El. pastas:", admin.email);
    console.log("Role:", admin.role);
  } catch (error) {
    console.error("\nKlaida:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("\nMongoDB atsijungta.");
  }
};

resetAdminPassword();
