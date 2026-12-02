const User = require('../models/User');
const Ride = require('../models/Ride');
const Booking = require('../models/Booking');
const Ticket = require('../models/Ticket');

// @desc    Get platform stats
// @route   GET /api/admin/stats
const getStats = async (req, res) => {
    try {
        const [users, rides, bookings, tickets, openTickets] = await Promise.all([
            User.countDocuments(),
            Ride.countDocuments(),
            Booking.countDocuments(),
            Ticket.countDocuments(),
            Ticket.countDocuments({ status: 'OPEN' })
        ]);

        res.json({ users, rides, bookings, tickets, openTickets });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all registered users for role management
// @route   GET /api/admin/users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({})
            .select('-password')
            .sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Promote or change a user's role (Admin only)
// @route   PATCH /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const allowedRoles = ['passenger', 'car_owner', 'admin'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({ message: 'Invalid role specified' });
        }

        if (req.user._id.toString() === req.params.id && role !== 'admin') {
            return res.status(400).json({ message: 'You cannot revoke your own admin access.' });
        }

        const targetUser = await User.findById(req.params.id).select('-password');
        if (!targetUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        targetUser.role = role;
        await targetUser.save();

        res.json(targetUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getStats, getAllUsers, updateUserRole };