const asyncHandler = require('express-async-handler');
const Category = require('../models/Category.model');
const Subcategory = require('../models/Subcategory.model');
const Product = require('../models/Product.model');

// @desc    Get all categories (for admin)
// @route   GET /api/categories
// @access  Private/Admin
const getCategories = asyncHandler(async (req, res) => {
    const categories = await Category.find({});
    res.json(categories);
});

// @desc    Get active categories (for users)
// @route   GET /api/categories/user
// @access  Public
const getUserCategories = asyncHandler(async (req, res) => {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json(categories);
});

// @desc    Add category
// @route   POST /api/categories
// @access  Private/Admin
const addCategory = asyncHandler(async (req, res) => {
    const { name } = req.body;

    // Image is handled by multer-storage-cloudinary middleware
    // It should be available in req.file
    if (!req.file) {
        res.status(400);
        throw new Error('Image is required');
    }

    // Check if category already exists
    const categoryExists = await Category.findOne({ name, isActive: true });
    if (categoryExists) {
        res.status(400);
        throw new Error('Category already exists');
    }

    const category = await Category.create({
        name,
        image: {
            url: req.file.path,
            public_id: req.file.filename,
        },
    });

    res.status(201).json(category);
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id);

    if (!category) {
        res.status(404);
        throw new Error('Category not found');
    }

    category.name = req.body.name || category.name;
    if (req.body.isActive !== undefined) {
        const isNowActive = req.body.isActive === 'true';
        category.isActive = isNowActive;

        if (!isNowActive) {
            await Subcategory.updateMany({ category: category._id }, { isActive: false });
            await Product.updateMany({ category: category._id }, { isActive: false });
        } else {
            // Recursively activate subcategories and products
            await Subcategory.updateMany({ category: category._id }, { isActive: true });
            await Product.updateMany({ category: category._id }, { isActive: true });
        }
    }

    if (req.file) {
        // If a new image is uploaded, we might want to delete the old one from Cloudinary
        // But for now, just update the reference
        category.image = {
            url: req.file.path,
            public_id: req.file.filename,
        };
    }

    const updatedCategory = await category.save();
    res.json(updatedCategory);
});

// @desc    Soft delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id);

    if (!category) {
        res.status(404);
        throw new Error('Category not found');
    }

    // Soft delete category
    // Toggle active status
    const newStatus = !category.isActive;
    category.isActive = newStatus;
    await category.save();

    // If we are deactivating, also deactivate subcategories and products
    if (!newStatus) {
        await Subcategory.updateMany({ category: category._id }, { isActive: false });
        await Product.updateMany({ category: category._id }, { isActive: false });
    } else {
        // If activating, also activate subcategories and products
        await Subcategory.updateMany({ category: category._id }, { isActive: true });
        await Product.updateMany({ category: category._id }, { isActive: true });
    }
    // Note: Reactivating a category doesn't automatically reactivate subcategories/products as that might not be desired.

    res.json({ message: newStatus ? 'Category activated' : 'Category deactivated', isActive: newStatus });

    // Note: The below redundant code is removed
    // res.json({ message: 'Category removed' });
});

module.exports = {
    getCategories,
    getUserCategories,
    addCategory,
    updateCategory,
    deleteCategory,
};
