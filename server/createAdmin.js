
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.ATLASDB_URL, {
            dbName: "crowdflow"
        });

        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error("Admin email and password are required");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await User.findOneAndUpdate(
            { email: email.toLowerCase() },
            {
                name: "CrowdFlow Admin",
                email: email.toLowerCase(),
                password: hashedPassword,
                role: "admin"
            },
            { upsert: true, new: true, runValidators: true }
        );

        console.log("Admin account created successfully:", admin.email);

    } catch (error) {
        console.log("Admin creation error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
