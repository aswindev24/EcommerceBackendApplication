const asyncHandler = require('express-async-handler');
const Address = require('../models/Address.model');

// @desc    Create new address
// @route   POST /api/addresses
// @access  Private
const createAddress = asyncHandler(async (req, res) => {
    const {
        fullName,
        phone,
        address,
        city,
        state,
        pincode,
        landmark,
        type,
        isDefault,
    } = req.body;

    // Use userId from the logged-in user
    const userId = req.user.userId;

    // If this is the first address, make it default
    const addressCount = await Address.countDocuments({ userId });
    const finalIsDefault = addressCount === 0 ? true : isDefault;

    // If setting as default, unset other default addresses for this user
    if (finalIsDefault) {
        await Address.updateMany({ userId }, { isDefault: false });
    }

    const newAddress = await Address.create({
        userId,
        fullName,
        phone,
        address,
        city,
        state,
        pincode,
        landmark,
        type,
        isDefault: finalIsDefault,
    });

    res.status(201).json(newAddress);
});

// @desc    Get all addresses for a user
// @route   GET /api/addresses
// @access  Private
const getAddresses = asyncHandler(async (req, res) => {
    const addresses = await Address.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(addresses);
});

// @desc    Update address
// @route   PUT /api/addresses/:id
// @access  Private
const updateAddress = asyncHandler(async (req, res) => {
    const address = await Address.findById(req.params.id);

    if (address) {
        // Ensure the address belongs to the user
        if (address.userId !== req.user.userId) {
            res.status(401);
            throw new Error('Not authorized to update this address');
        }

        // If setting as default, unset other default addresses
        if (req.body.isDefault && !address.isDefault) {
            await Address.updateMany({ userId: req.user.userId }, { isDefault: false });
        }

        address.fullName = req.body.fullName || address.fullName;
        address.phone = req.body.phone || address.phone;
        address.address = req.body.address || address.address;
        address.city = req.body.city || address.city;
        address.state = req.body.state || address.state;
        address.pincode = req.body.pincode || address.pincode;
        address.landmark = req.body.landmark !== undefined ? req.body.landmark : address.landmark;
        address.type = req.body.type || address.type;
        address.isDefault = req.body.isDefault !== undefined ? req.body.isDefault : address.isDefault;

        const updatedAddress = await address.save();
        res.json(updatedAddress);
    } else {
        res.status(404);
        throw new Error('Address not found');
    }
});

// @desc    Delete address
// @route   DELETE /api/addresses/:id
// @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
    const address = await Address.findById(req.params.id);

    if (address) {
        // Ensure the address belongs to the user
        if (address.userId !== req.user.userId) {
            res.status(401);
            throw new Error('Not authorized to delete this address');
        }

        const wasDefault = address.isDefault;
        await address.deleteOne();

        // If we deleted the default address, make the most recent one default if it exists
        if (wasDefault) {
            const latestAddress = await Address.findOne({ userId: req.user.userId }).sort({ createdAt: -1 });
            if (latestAddress) {
                latestAddress.isDefault = true;
                await latestAddress.save();
            }
        }

        res.json({ message: 'Address removed' });
    } else {
        res.status(404);
        throw new Error('Address not found');
    }
});

module.exports = {
    createAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
};
