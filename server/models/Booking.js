const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    ride: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ride',
        required: true,
    },
    passenger: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    seatsBooked: {
        type: Number,
        required: true,
        min: 1,
    },
    status: {
        type: String,
        enum: ['CONFIRMED', 'CANCELLED'],
        default: 'CONFIRMED',
    },
    ticketId: { // Use as reference for creating ticket if needed or display
        type: String,
    }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
