const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
    carOwner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    from: { type: String, required: true },
    to: { type: String, required: true },
    via: [String],
    date: { type: Date, required: true },
    time: { type: String, required: true }, // e.g., "14:30"
    vehicleDetails: {
        model: String,
        plateNumber: String,
        vehicleType: {
            type: String,
            enum: ['hatchback_4', 'sedan_4', 'suv_6', 'suv_7'],
            default: 'suv_7'
        },
        totalCapacity: { type: Number, default: 6 },
        offeredSeats: [String], // Array of seat IDs offered by owner (e.g. ["1A", "2A", "2B", "3A"])
    },
    availableSeats: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true },
    luggage: { type: Boolean, default: false },
    contact: { type: String, required: true },
    comments: String,
    status: {
        type: String,
        enum: ['ACTIVE', 'FULL', 'COMPLETED', 'CANCELLED'],
        default: 'ACTIVE',
    },
    passengers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    bookedSeatIds: [String], // Array of booked seat IDs e.g. ["1A"]
}, { timestamps: true });

module.exports = mongoose.model('Ride', rideSchema);
