const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const products = require('../controllers/productController');
const orders = require('../controllers/orderController');

// Auth Routes
router.post('/api/register', auth.register);
router.post('/api/login', auth.login);
router.post('/api/logout', auth.logout);
router.get('/api/user', auth.getUser);

// Product Routes
router.get('/api/products', products.getAll);
router.get('/api/products/:id', products.getOne);
router.get('/api/categories', products.getCategories);

// Order Routes
router.post('/api/orders', orders.placeOrder);
router.get('/api/orders', orders.getOrders);

module.exports = router;