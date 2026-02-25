const mongoose = require("mongoose");
const User = require("./models/account");
const dotenv = require("dotenv");
dotenv.config();    

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB connected");

        const existingAdmin = await User.findOne({ email: "murithiowen1@gmail.com" });
        if (existingAdmin) {
            console.log("Admin already exists");
            return;
        }
        const admin = new User({
            name: "Admin",
            email: "murithiowen1@gamil.com",
            password: "admin6487",
            role: "admin",
          
        });

        await admin.save();
        console.log("Admin created successfully");
    } catch (error) {
        console.error("[ERROR] Seed Admin:", error);
    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();