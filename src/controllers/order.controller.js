const asyncHandler = require('express-async-handler');
const Order = require('../models/Order.model');
const Cart = require('../models/Cart.model');
const Product = require('../models/Product.model');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        totalPrice,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
        res.status(400);
        throw new Error('No order items');
    }

    // Map frontend camelCase fields to backend DB schema fields
    const dbOrderItems = orderItems.map((item) => ({
        product: item.productId || item.product, // Handle both if necessary, but prioritize new frontend structure
        name: item.productName || item.name,
        qty: item.quantity || item.qty,
        image: item.productImage || item.image,
        price: item.price,
    }));

    // Create the order
    const order = new Order({
        user: req.user._id,
        orderItems: dbOrderItems,
        customerInfo: {
            name: shippingAddress.fullName,
            email: req.user.email,
            phone: shippingAddress.phone,
            address: `${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pincode}`,
        },
        paymentMethod,
        totalPrice,
        status: 'Pending',
    });

    const createdOrder = await order.save();

    // Clear user's cart after successful order
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
        cart.items = [];
        await cart.save();
    }

    // Optional: Update product stock
    for (const item of dbOrderItems) {
        const product = await Product.findById(item.product);
        if (product) {
            product.stock = product.stock - item.qty;
            await product.save();
        }
    }

    res.status(201).json(createdOrder);
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate(
        'user',
        'name email'
    );

    if (order) {
        // Ensure user can only see their own order (unless admin)
        if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
            res.status(401);
            throw new Error('Not authorized to view this order');
        }
        res.json(order);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
    res.json(orders);
});

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (order) {
        order.status = status;
        // If delivered, update deliveredAt
        if (status === 'Delivered') {
            order.deliveredAt = Date.now();
            order.isPaid = true;
            order.paidAt = Date.now();
        }

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    getOrders,
    updateOrderStatus,
};
