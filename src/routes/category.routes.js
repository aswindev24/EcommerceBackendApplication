const express = require('express');
const router = express.Router();
const {
    getCategories,
    getUserCategories,
    addCategory,
    updateCategory,
    deleteCategory,
} = require('../controllers/category.controller');
const { isAuth } = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');
const { upload } = require('../services/cloudinary.service');

// Public route for users
router.get('/user', getUserCategories);

router.route('/')
    .get(isAuth, isAdmin, getCategories)
    .post(isAuth, isAdmin, upload.single('image'), addCategory);

router.route('/:id')
    .put(isAuth, isAdmin, upload.single('image'), updateCategory)
    .delete(isAuth, isAdmin, deleteCategory);

module.exports = router;
