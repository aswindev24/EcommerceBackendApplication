const express = require('express');
const router = express.Router();
const { authAdmin, registerAdmin, changePassword } = require('../controllers/auth.controller');
const { isAuth } = require('../middleware/isAuth');

router.post('/login', authAdmin);
router.post('/register', registerAdmin);
router.put('/change-password', isAuth, changePassword);

module.exports = router;
