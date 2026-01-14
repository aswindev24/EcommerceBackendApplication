const express = require('express');
const router = express.Router();
const {
    getSubcategories,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory,
} = require('../controllers/subcategory.controller');
const { isAuth } = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');

router.route('/')
    .get(isAuth, isAdmin, getSubcategories)
    .post(isAuth, isAdmin, addSubcategory);

router.route('/:id')
    .put(isAuth, isAdmin, updateSubcategory)
    .delete(isAuth, isAdmin, deleteSubcategory);

module.exports = router;
