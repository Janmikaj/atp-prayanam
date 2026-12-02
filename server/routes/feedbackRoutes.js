const express = require('express');
const router = express.Router();
const {
    submitFeedback,
    createTicket,
    getAllFeedback,
    getTickets,
    resolveTicket
} = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, submitFeedback)
    .get(protect, authorize('admin'), getAllFeedback);

router.route('/tickets')
    .post(protect, createTicket)
    .get(protect, authorize('admin', 'car_owner'), getTickets);

router.put('/tickets/:id', protect, authorize('admin'), resolveTicket);

module.exports = router;