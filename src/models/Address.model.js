const mongoose = require('mongoose');

const addressSchema = mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
            ref: 'User',
        },
        fullName: {
            type: String,
            required: true,
        },
        phone: {
            type: String,
            required: true,
        },
        address: {
            type: String,
            required: true,
        },
        city: {
            type: String,
            required: true,
        },
        state: {
            type: String,
            required: true,
        },
        pincode: {
            type: String,
            required: true,
        },
        landmark: {
            type: String,
        },
        type: {
            type: String,
            enum: ['Home', 'Work', 'Other'],
            default: 'Home',
        },
        isDefault: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const Address = mongoose.model('Address', addressSchema);

module.exports = Address;
