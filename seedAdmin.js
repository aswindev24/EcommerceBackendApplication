const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Admin = require('./src/models/Admin.model');
const connectDB = require('./src/config/db');

dotenv.config();

const seedAdmin = async () => {
    try {
        await connectDB();

        // These variables are only for initial setup or emergencies.
        // Normal login uses the credentials stored in your MongoDB database.
        const email = 'admin@gmail.com';
        const password = 'admin@1234';

        const adminExists = await Admin.findOne({ email });

        if (adminExists) {
            console.log('Admin user already exists with this email.');
            // Optional: Update password if it already exists to match the user's request
            // adminExists.password = password;
            // await adminExists.save();
            // console.log('Password updated.');
        } else {
            const admin = await Admin.create({
                name: 'Super Admin',
                email: email,
                password: password,
            });
            console.log('Admin user created successfully!');
            console.log(`Initial Login -> Email: ${email}, Password: ${password}`);
        }


    } catch (error) {
        console.error('Error seeding admin:', error);
    } finally {
        process.exit();
    }
};

seedAdmin();
