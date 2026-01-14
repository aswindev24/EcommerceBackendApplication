const express = require('express');
const router = express.Router();
const {
    createAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
} = require('../controllers/address.controller');
const { userAuth } = require('../middleware/userAuth');

router.use(userAuth); // Protect all address routes

router.route('/')
    .get(getAddresses)
    .post(createAddress);

router.route('/:id')
    .put(updateAddress)
    .delete(deleteAddress);

module.exports = router;
