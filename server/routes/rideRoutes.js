const express = require('express');
const router = express.Router();
const { createRide, getRides, getRideById } = require('../controllers/rideController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, authorize('car_owner', 'admin'), createRide)
    .get(getRides);

router.route('/:id')
    .get(protect, getRideById);

module.exports = router;
