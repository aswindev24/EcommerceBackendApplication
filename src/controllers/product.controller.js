const asyncHandler = require('express-async-handler');
const Product = require('../models/Product.model');

// @desc    Get all products
// @route   GET /api/products
// @access  Private/Admin
const getProducts = asyncHandler(async (req, res) => {
    const products = await Product.find({})
        .populate('category', 'name')
        .populate('subcategory', 'name');
    res.json(products);
});

// @desc    Add product
// @route   POST /api/products
// @access  Private/Admin
const addProduct = asyncHandler(async (req, res) => {
    const { name, price, stock, categoryId, subcategoryId, description } = req.body;

    // Check if product with same name exists and is active
    const productExists = await Product.findOne({ name, isActive: true });
    if (productExists) {
        res.status(400);
        throw new Error('Product already exists with this name');
    }

    let images = [];
    if (req.files && req.files.length > 0) {
        images = req.files.map(file => ({
            url: file.path,
            public_id: file.filename
        }));
    }

    const product = await Product.create({
        name,
        price,
        stock,
        description,
        category: categoryId,
        subcategory: subcategoryId,
        images,
    });

    const populatedProduct = await Product.findById(product._id)
        .populate('category', 'name')
        .populate('subcategory', 'name');

    res.status(201).json(populatedProduct);
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
        res.status(404);
        throw new Error('Product not found');
    }

    product.name = req.body.name || product.name;
    product.price = req.body.price || product.price;
    product.stock = req.body.stock || product.stock;
    product.description = req.body.description || product.description;
    product.category = req.body.categoryId || product.category;
    product.subcategory = req.body.subcategoryId || product.subcategory;

    if (req.body.isActive !== undefined) {
        product.isActive = req.body.isActive === 'true' || req.body.isActive === true;
    }

    if (req.files && req.files.length > 0) {
        const newImages = req.files.map(file => ({
            url: file.path,
            public_id: file.filename
        }));
        // For simplicity, we replace images. 
        // In a real app, we might handle deletions of specific images.
        product.images = newImages;
    }

    const updatedProduct = await product.save();

    const populatedProduct = await Product.findById(updatedProduct._id)
        .populate('category', 'name')
        .populate('subcategory', 'name');

    res.json(populatedProduct);
});

// @desc    Toggle product status
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
        res.status(404);
        throw new Error('Product not found');
    }

    const newStatus = !product.isActive;
    product.isActive = newStatus;
    await product.save();

    res.json({
        message: newStatus ? 'Product activated' : 'Product deactivated',
        isActive: newStatus
    });
});

// @desc    Update product stock
// @route   PATCH /api/products/:id/stock
// @access  Private/Admin
const updateProductStock = asyncHandler(async (req, res) => {
    const { stock } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
        res.status(404);
        throw new Error('Product not found');
    }

    product.stock = stock;
    const updatedProduct = await product.save();

    const populatedProduct = await Product.findById(updatedProduct._id)
        .populate('category', 'name')
        .populate('subcategory', 'name');

    res.json(populatedProduct);
});

// @desc    Get products by category (User-facing)
// @route   GET /api/products/user/category/:categoryId
// @access  Public
const getProductsByCategory = asyncHandler(async (req, res) => {
    const { categoryId } = req.params;

    // Fetch only active products for the specific category
    const products = await Product.find({
        category: categoryId,
        isActive: true
    })
        .populate('category', 'name')
        .populate('subcategory', 'name')
        .sort({ createdAt: -1 }); // Most recent first

    res.json(products);
});

// @desc    Get single product by ID (User-facing)
// @route   GET /api/products/user/:id
// @access  Public
const getUserProductById = asyncHandler(async (req, res) => {
    const product = await Product.findOne({
        _id: req.params.id,
        isActive: true
    })
        .populate('category', 'name')
        .populate('subcategory', 'name');

    if (!product) {
        res.status(404);
        throw new Error('Product not found');
    }

    res.json(product);
});

module.exports = {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductsByCategory,
    getUserProductById,
    updateProductStock,
};
