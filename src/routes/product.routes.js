const express = require('express');
const router = express.Router();
const {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductsByCategory,
    getUserProductById,
    updateProductStock,
} = require('../controllers/product.controller');
const { isAuth } = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');
const { upload } = require('../services/cloudinary.service');

// Public/User routes (no admin check)
router.get('/user/category/:categoryId', getProductsByCategory);
router.get('/user/:id', getUserProductById);

// Admin routes
router.route('/')
    .get(isAuth, isAdmin, getProducts)
    .post(isAuth, isAdmin, upload.array('images'), addProduct);

router.route('/:id')
    .put(isAuth, isAdmin, upload.array('images'), updateProduct)
    .delete(isAuth, isAdmin, deleteProduct);

router.patch('/:id/stock', isAuth, isAdmin, updateProductStock);

module.exports = router;
