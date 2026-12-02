const Feedback = require('../models/Feedback');
const Ticket = require('../models/Ticket');
const Booking = require('../models/Booking');

// @desc    Submit feedback (auto-creates ticket if rating <= 2 or raiseTicket is true)
// @route   POST /api/feedback
// @access  Private
const submitFeedback = async (req, res) => {
    try {
        const { bookingId, rating, comment, raiseTicket } = req.body;

        const booking = await Booking.findById(bookingId).populate('ride');
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.passenger.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const numericRating = Number(rating);

        const feedback = await Feedback.create({
            booking: bookingId,
            passenger: req.user.id,
            ride: booking.ride._id,
            rating: numericRating,
            comment: comment || 'No additional comments provided.',
        });

        let ticket = null;
        if (numericRating <= 2 || raiseTicket) {
            ticket = await Ticket.create({
                feedback: feedback._id,
                raisedBy: req.user.id,
                ride: booking.ride._id,
                description: `[Rating: ${numericRating}/5] ${comment || 'Passenger requested support review.'}`,
            });
        }

        res.status(201).json({ feedback, ticket });
    } catch (error) {
        console.error('Submit Feedback Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Raise a direct support ticket for a booking
// @route   POST /api/feedback/tickets
// @access  Private
const createTicket = async (req, res) => {
    try {
        const { bookingId, issueType, description } = req.body;

        const booking = await Booking.findById(bookingId).populate('ride');
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.passenger.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const ticket = await Ticket.create({
            raisedBy: req.user.id,
            ride: booking.ride._id,
            description: `${issueType ? `[${issueType}] ` : ''}${description}`,
        });

        const populatedTicket = await Ticket.findById(ticket._id)
            .populate('raisedBy', 'name email phone')
            .populate('ride', 'from to date time');

        res.status(201).json(populatedTicket);
    } catch (error) {
        console.error('Create Ticket Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get all passenger feedback & ratings (Admin view)
// @route   GET /api/feedback
// @access  Private (Admin)
const getAllFeedback = async (req, res) => {
    try {
        const feedbacks = await Feedback.find({})
            .populate('passenger', 'name email phone')
            .populate({
                path: 'ride',
                select: 'from to date time carOwner',
                populate: { path: 'carOwner', select: 'name email phone' }
            })
            .sort({ createdAt: -1 });

        res.json(feedbacks);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all tickets (Admin/Owner view)
// @route   GET /api/feedback/tickets
// @access  Private (Admin/Owner)
const getTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find({})
            .populate('raisedBy', 'name email phone')
            .populate({
                path: 'ride',
                populate: { path: 'carOwner', select: 'name email phone' }
            })
            .sort({ createdAt: -1 });

        res.json(tickets);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Resolve ticket
// @route   PUT /api/feedback/tickets/:id
// @access  Private (Admin)
const resolveTicket = async (req, res) => {
    try {
        const { resolution } = req.body;
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        ticket.status = 'RESOLVED';
        ticket.resolution = resolution;
        await ticket.save();

        res.json(ticket);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { submitFeedback, createTicket, getAllFeedback, getTickets, resolveTicket };