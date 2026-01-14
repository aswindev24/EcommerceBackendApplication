const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Admin = require('./src/models/Admin.model');
const connectDB = require('./src/config/db');

dotenv.config();

const resetAdminPassword = async () => {
    try {
        await connectDB();

        // Emergency Reset: Use these to gain access if locked out.
        // Once changed in-app, the DB will hold the new value and these won't be used.
        const email = 'admin@gmail.com';
        const newPassword = 'Admin@1234';

        const admin = await Admin.findOne({ email });

        if (admin) {
            console.log(`Found admin user: ${admin.email}`);
            // Mongoose pre-save hook will hash this
            admin.password = newPassword;
            await admin.save();
            console.log('Password has been reset successfully.');
        } else {
            console.log('Admin user not found. Creating a new one...');
            await Admin.create({
                name: 'Super Admin',
                email: email,
                password: newPassword
            });
            console.log('Admin user created successfully.');
        }

    } catch (error) {
        console.error('Error resetting password:', error);
    } finally {
        process.exit();
    }
};

resetAdminPassword();
