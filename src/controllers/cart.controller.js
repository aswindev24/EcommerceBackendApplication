const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart.model');
const Product = require('../models/Product.model');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
    let cart = await Cart.findOne({ user: req.user._id }).populate({
        path: 'items.product',
        select: 'name price image brand category stock isActive images discount', // Select fields needed for frontend
        populate: {
            path: 'category',
            select: 'name'
        }
    });

    if (!cart) {
        // If no cart exists for user, create an empty one
        cart = await Cart.create({
            user: req.user._id,
            items: [],
        });
    }

    // Filter out inactive products or nulls (in case product was deleted)
    cart.items = cart.items.filter(item => item.product && item.product.isActive);

    // If we filtered items, save the cart
    if (cart.isModified('items')) {
        await cart.save();
    }

    res.json(cart);
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
        res.status(404);
        throw new Error('Product not found');
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
        cart = await Cart.create({
            user: req.user._id,
            items: [],
        });
    }

    // Check if item already exists in cart
    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
        // Update quantity
        cart.items[itemIndex].quantity += quantity;
    } else {
        // Add new item
        cart.items.push({ product: productId, quantity });
    }

    await cart.save();

    // Populate and return updated cart
    const populatedCart = await Cart.findById(cart._id).populate({
        path: 'items.product',
        select: 'name price image brand category stock isActive images discount',
        populate: {
            path: 'category',
            select: 'name'
        }
    });

    res.json(populatedCart);
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
        res.status(404);
        throw new Error('Cart not found');
    }

    cart.items = cart.items.filter(item => item.product.toString() !== productId);

    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate({
        path: 'items.product',
        select: 'name price image brand category stock isActive images discount',
        populate: {
            path: 'category',
            select: 'name'
        }
    });

    res.json(populatedCart);
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (quantity <= 0) {
        // If quantity is 0 or less, remove item
        return removeFromCart(req, res);
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
        res.status(404);
        throw new Error('Cart not found');
    }

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
        cart.items[itemIndex].quantity = quantity;
        await cart.save();
    } else {
        res.status(404);
        throw new Error('Item not found in cart');
    }

    const populatedCart = await Cart.findById(cart._id).populate({
        path: 'items.product',
        select: 'name price image brand category stock isActive images discount',
        populate: {
            path: 'category',
            select: 'name'
        }
    });

    res.json(populatedCart);
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
    let cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
        cart.items = [];
        await cart.save();
    }

    res.json({ message: 'Cart cleared', items: [] });
});

module.exports = {
    getCart,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
};
