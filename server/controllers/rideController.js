const Ride = require('../models/Ride');

// @desc    Get all active rides (with optional from/to/date filters)
// @route   GET /api/rides
// @access  Public
const getRides = async (req, res) => {
    try {
        const { from, to, date } = req.query;
        const query = { status: { $in: ['ACTIVE', 'FULL'] } };

        if (from) {
            query.from = { $regex: from.trim(), $options: 'i' };
        }
        if (to) {
            query.to = { $regex: to.trim(), $options: 'i' };
        }
        if (date) {
            query.date = date;
        }

        const rides = await Ride.find(query)
            .populate('carOwner', 'name phone email')
            .sort({ createdAt: -1 });

        res.json(rides);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get single ride by ID
// @route   GET /api/rides/:id
// @access  Public
const getRideById = async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id).populate('carOwner', 'name phone email');
        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }
        res.json(ride);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create a new ride
// @route   POST /api/rides
// @access  Private (Car Owner / Admin)
const createRide = async (req, res) => {
    try {
        const {
            from,
            to,
            date,
            time,
            price,
            availableSeats,
            vehicleDetails,
            via,
            luggage,
            contact,
            comments
        } = req.body;

        const offeredSeatsCount = vehicleDetails?.offeredSeats?.length;
        const seats = Number(availableSeats) || offeredSeatsCount || 4;

        const ride = await Ride.create({
            carOwner: req.user.id,
            from,
            to,
            via: Array.isArray(via) ? via : via ? via.split(',').map(s => s.trim()).filter(Boolean) : [],
            date,
            time,
            vehicleDetails,
            availableSeats: seats,
            price: Number(price),
            luggage: Boolean(luggage),
            contact: contact || req.user.phone || 'Not Provided',
            comments,
            status: 'ACTIVE'
        });

        const populatedRide = await Ride.findById(ride._id).populate('carOwner', 'name phone email');
        res.status(201).json(populatedRide);
    } catch (error) {
        console.error('Create Ride Error:', error.message);
        res.status(400).json({ message: error.message });
    }
};

// @desc    Cancel or delete a ride
// @route   DELETE /api/rides/:id
// @access  Private (Car Owner / Admin)
const deleteRide = async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id);
        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        if (ride.carOwner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to remove this ride' });
        }

        await ride.deleteOne();
        res.json({ message: 'Ride removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { getRides, getRideById, createRide, deleteRide };