const express = require('express');
const router = express.Router();
const {
    getCart,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
} = require('../controllers/cart.controller');
const { userAuth } = require('../middleware/userAuth');

// All cart routes require authentication
router.use(userAuth);

router.route('/')
    .get(getCart)
    .post(addToCart)
    .delete(clearCart);

router.route('/:productId')
    .put(updateCartItem)
    .delete(removeFromCart);

module.exports = router;
