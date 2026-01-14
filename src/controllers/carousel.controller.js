const asyncHandler = require('express-async-handler');
const Carousel = require('../models/Carousel.model');

// @desc    Get all carousel offers (Admin)
// @route   GET /api/carousel/admin
// @access  Private/Admin
const getOffersAdmin = asyncHandler(async (req, res) => {
    const offers = await Carousel.find({}).sort({ priority: 1 });
    res.json(offers);
});

// @desc    Create a new carousel offer (Admin)
// @route   POST /api/carousel/admin
// @access  Private/Admin
const createOfferAdmin = asyncHandler(async (req, res) => {
    const {
        offerName,
        title,
        priority,
        status,
        startDate,
        endDate
    } = req.body;

    if (!req.file) {
        res.status(400);
        throw new Error('Image is required');
    }

    const offer = await Carousel.create({
        adminId: req.admin._id,
        offerName,
        title,
        imageUrl: req.file.path,
        priority: priority || 0,
        status: status || 'active',
        startDate,
        endDate,
    });

    if (offer) {
        res.status(201).json(offer);
    } else {
        res.status(400);
        throw new Error('Invalid offer data');
    }
});

// @desc    Update a carousel offer (Admin)
// @route   PUT /api/carousel/admin/:id
// @access  Private/Admin
const updateOfferAdmin = asyncHandler(async (req, res) => {
    const offer = await Carousel.findById(req.params.id);

    if (offer) {
        offer.offerName = req.body.offerName || offer.offerName;
        offer.title = req.body.title || offer.title;
        offer.priority = req.body.priority ?? offer.priority;
        offer.status = req.body.status || offer.status;
        offer.startDate = req.body.startDate || offer.startDate;
        offer.endDate = req.body.endDate || offer.endDate;

        if (req.file) {
            offer.imageUrl = req.file.path;
        } else if (req.body.imageUrl) {
            offer.imageUrl = req.body.imageUrl;
        }

        const updatedOffer = await offer.save();
        res.json(updatedOffer);
    } else {
        res.status(404);
        throw new Error('Offer not found');
    }
});

// @desc    Delete a carousel offer (Admin)
// @route   DELETE /api/carousel/admin/:id
// @access  Private/Admin
const deleteOfferAdmin = asyncHandler(async (req, res) => {
    const offer = await Carousel.findById(req.params.id);

    if (offer) {
        await offer.deleteOne();
        res.json({ message: 'Offer removed' });
    } else {
        res.status(404);
        throw new Error('Offer not found');
    }
});

// @desc    Get active carousel offers (User)
// @route   GET /api/carousel/user
// @access  Public
const getActiveOffersUser = asyncHandler(async (req, res) => {
    const now = new Date();
    const offers = await Carousel.find({
        status: 'active',
        startDate: { $lte: now },
        endDate: { $gte: now }
    }).sort({ priority: 1 });

    // Map to the format requested by the user
    const mappedOffers = offers.map(offer => ({
        id: offer._id,
        title: offer.title,
        imageUrl: offer.imageUrl,
        priority: offer.priority,
        status: offer.status
    }));

    res.json(mappedOffers);
});

module.exports = {
    getOffersAdmin,
    createOfferAdmin,
    updateOfferAdmin,
    deleteOfferAdmin,
    getActiveOffersUser
};
