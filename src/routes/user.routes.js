const express = require('express');
const router = express.Namespace ? express.Namespace('/api/users') : express.Router();
const {
    registerUser,
    loginUser,
    updateUserProfile,
} = require('../controllers/user.controller');
const { userAuth } = require('../middleware/userAuth');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.put('/profile', userAuth, updateUserProfile);

module.exports = router;
