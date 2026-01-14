const express = require('express');
const router = express.Router();
const {
    getOffersAdmin,
    createOfferAdmin,
    updateOfferAdmin,
    deleteOfferAdmin,
    getActiveOffersUser
} = require('../controllers/carousel.controller');
const { isAuth } = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');
const { upload } = require('../services/cloudinary.service');

// Admin Routes
router.route('/admin')
    .get(isAuth, isAdmin, getOffersAdmin)
    .post(isAuth, isAdmin, upload.single('image'), createOfferAdmin);

router.route('/admin/:id')
    .put(isAuth, isAdmin, upload.single('image'), updateOfferAdmin)
    .delete(isAuth, isAdmin, deleteOfferAdmin);

// User Routes
router.get('/user', getActiveOffersUser);

module.exports = router;
