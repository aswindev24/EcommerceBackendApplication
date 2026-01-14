const asyncHandler = require('express-async-handler');
const Subcategory = require('../models/Subcategory.model');
const Product = require('../models/Product.model');

// @desc    Get all subcategories
// @route   GET /api/subcategories
// @access  Private/Admin
const getSubcategories = asyncHandler(async (req, res) => {
    const subcategories = await Subcategory.find({}).populate('category', 'name');
    res.json(subcategories);
});

// @desc    Add subcategory
// @route   POST /api/subcategories
// @access  Private/Admin
const addSubcategory = asyncHandler(async (req, res) => {
    const { name, categoryId } = req.body;

    // Check if subcategory already exists
    const subcategoryExists = await Subcategory.findOne({ name, isActive: true });
    if (subcategoryExists) {
        res.status(400);
        throw new Error('Subcategory already exists');
    }

    const subcategory = await Subcategory.create({
        name,
        category: categoryId,
    });

    res.status(201).json(subcategory);
});

// @desc    Update subcategory
// @route   PUT /api/subcategories/:id
// @access  Private/Admin
const updateSubcategory = asyncHandler(async (req, res) => {
    const subcategory = await Subcategory.findById(req.params.id);

    if (!subcategory) {
        res.status(404);
        throw new Error('Subcategory not found');
    }

    subcategory.name = req.body.name || subcategory.name;
    subcategory.category = req.body.categoryId || subcategory.category;
    if (req.body.isActive !== undefined) {
        subcategory.isActive = req.body.isActive;
        if (!subcategory.isActive) {
            await Product.updateMany({ subcategory: subcategory._id }, { isActive: false });
        } else {
            await Product.updateMany({ subcategory: subcategory._id }, { isActive: true });
        }
    }

    const updatedSubcategory = await subcategory.save();
    res.json(updatedSubcategory);
});

// @desc    Soft delete subcategory
// @route   DELETE /api/subcategories/:id
// @access  Private/Admin
const deleteSubcategory = asyncHandler(async (req, res) => {
    const subcategory = await Subcategory.findById(req.params.id);

    if (!subcategory) {
        res.status(404);
        throw new Error('Subcategory not found');
    }

    // Toggle active status
    const newStatus = !subcategory.isActive;
    subcategory.isActive = newStatus;
    await subcategory.save();

    // If deactivating, also deactivate products
    if (!newStatus) {
        await Product.updateMany({ subcategory: subcategory._id }, { isActive: false });
    } else {
        await Product.updateMany({ subcategory: subcategory._id }, { isActive: true });
    }

    res.json({ message: newStatus ? 'Subcategory activated' : 'Subcategory deactivated', isActive: newStatus });

    // Soft delete products in this subcategory
    // Note: Duplicate removal logic removed
    // res.json({ message: 'Subcategory removed' });
});

module.exports = {
    getSubcategories,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory,
};
