const express = require('express');
const router = express.Router();
const {
    getOrders,
    getOrderById,
    updateOrderStatus,
    createOrder,
    getMyOrders,
} = require('../controllers/order.controller');
const { userAuth } = require('../middleware/userAuth');
const { isAuth } = require('../middleware/isAuth'); // Restore isAuth
const isAdmin = require('../middleware/isAdmin');

router.route('/')
    .post(userAuth, createOrder)
    .get(isAuth, isAdmin, getOrders);

router.route('/myorders').get(userAuth, getMyOrders);

router.route('/:id')
    .get(userAuth, getOrderById) // Note: This might block Admin from viewing order details if they share this route.
    .put(isAuth, isAdmin, updateOrderStatus);

module.exports = router;
