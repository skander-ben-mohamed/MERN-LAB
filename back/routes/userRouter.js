const express = require('express');
const router = express.Router();
const userController = require('../controller/userController');
const { protect , adminOnly } = require ("../middlewares/authMiddleware") ;

router . post ("/register", userController.registerUser ) ;
router . post ("/login", userController.loginUser ) ;

// Private profile route protected by JWT
router . get("/profile", protect, userController.getUserProfile ) ;

// Administrator - only route ( Valid JWT + admin role )
router . get("/", protect , adminOnly , userController.getAllUsers );


module.exports = router;