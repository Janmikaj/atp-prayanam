const Booking = require('../models/Booking');
const Ride = require('../models/Ride');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @desc    Book a ride & notify both passenger and car owner via email
// @route   POST /api/bookings
// @access  Private
const bookRide = async (req, res) => {
    try {
        const { rideId, seatsBooked, seatIds } = req.body;
        const seatsToBook = Number(seatsBooked) || (seatIds ? seatIds.length : 1);

        const ride = await Ride.findById(rideId).populate('carOwner', 'name email phone');

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        if (ride.availableSeats < seatsToBook) {
            return res.status(400).json({ message: 'Not enough seats available' });
        }

        if (ride.status !== 'ACTIVE') {
            return res.status(400).json({ message: 'Ride is not active' });
        }

        const seatLabels = seatIds && seatIds.length > 0 ? seatIds.join(', ') : `Seat ${seatsToBook}`;

        // Create booking
        const booking = await Booking.create({
            ride: rideId,
            passenger: req.user.id,
            seatsBooked: seatsToBook,
            ticketId: seatLabels
        });

        // Update ride seats and booked seat IDs
        ride.availableSeats -= seatsToBook;
        ride.passengers.push(req.user.id);
        if (seatIds && Array.isArray(seatIds)) {
            ride.bookedSeatIds = [...(ride.bookedSeatIds || []), ...seatIds];
        }

        if (ride.availableSeats === 0) {
            ride.status = 'FULL';
        }

        await ride.save();

        // Fetch full passenger details for email notifications
        const passengerUser = await User.findById(req.user.id).select('name email phone');
        const driverUser = ride.carOwner;
        const totalFare = (ride.price || 0) * seatsToBook;
        const formattedDate = ride.date
            ? new Date(ride.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })
            : 'Scheduled Date';

        console.log('Booking created -> Passenger email:', passengerUser?.email, '| Driver email:', driverUser?.email);

        // 1. Send Ride Confirmation Email to Passenger
        if (passengerUser?.email) {
            sendEmail({
                to: passengerUser.email,
                subject: `Booking Confirmed: ${ride.from} to ${ride.to} | ATP Prayanam`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                        <div style="background: linear-gradient(135deg, #1d4ed8, #0284c7); color: white; padding: 20px 24px;">
                            <h2 style="margin: 0;">Ride Booking Confirmed</h2>
                            <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">Thank you for riding with ATP Prayanam, ${passengerUser.name}!</p>
                        </div>
                        <div style="padding: 24px; color: #0f172a; line-height: 1.6;">
                            <h3 style="margin-top: 0; color: #0369a1;">Trip & Ticket Details</h3>
                            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Route:</strong></td><td>${ride.from} &rarr; ${ride.to}</td></tr>
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Date & Time:</strong></td><td>${formattedDate} at ${ride.time || 'Scheduled'}</td></tr>
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Booked Seats:</strong></td><td>${seatLabels} (${seatsToBook} seat${seatsToBook > 1 ? 's' : ''})</td></tr>
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Total Fare:</strong></td><td><strong>&#8377;${totalFare}</strong></td></tr>
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Vehicle:</strong></td><td>${ride.vehicleDetails?.model || 'Verified Car'} (${ride.vehicleDetails?.plateNumber || 'AP Registered'})</td></tr>
                            </table>

                            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 18px 0;" />

                            <h3 style="margin-top: 0; color: #0369a1;">Car Owner / Driver Contact</h3>
                            <p style="margin: 4px 0; font-size: 14px;"><strong>Name:</strong> ${driverUser?.name || 'Verified Driver'}</p>
                            <p style="margin: 4px 0; font-size: 14px;"><strong>Phone:</strong> ${driverUser?.phone || 'Available in My Bookings'}</p>
                            <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> ${driverUser?.email || 'N/A'}</p>
                        </div>
                        <div style="background: #f8fafc; padding: 14px 24px; font-size: 12px; color: #64748b; text-align: center;">
                            ATP Prayanam Intercity Mobility Network &bull; Safe Travels!
                        </div>
                    </div>
                `
            }).catch(err => console.error('Passenger email failed:', err.message));
        }

        // 2. Send New Passenger Alert Email to Car Owner (Driver)
        if (driverUser?.email) {
            sendEmail({
                to: driverUser.email,
                subject: `New Seat Booking (${seatLabels}): ${ride.from} to ${ride.to}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                        <div style="background: linear-gradient(135deg, #0f172a, #1e3a8a); color: white; padding: 20px 24px;">
                            <h2 style="margin: 0;">New Passenger Booked Your Ride!</h2>
                            <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">Hello ${driverUser.name}, a traveler just reserved seat(s) on your trip.</p>
                        </div>
                        <div style="padding: 24px; color: #0f172a; line-height: 1.6;">
                            <h3 style="margin-top: 0; color: #0369a1;">Passenger Details</h3>
                            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Passenger Name:</strong></td><td>${passengerUser?.name || 'Traveler'}</td></tr>
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Phone Number:</strong></td><td>${passengerUser?.phone || 'Not provided'}</td></tr>
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Email Address:</strong></td><td>${passengerUser?.email || 'Not provided'}</td></tr>
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Seats Reserved:</strong></td><td>${seatLabels} (${seatsToBook} seat${seatsToBook > 1 ? 's' : ''})</td></tr>
                                <tr><td style="padding: 6px 0; color: #475569;"><strong>Fare Receivable:</strong></td><td><strong>&#8377;${totalFare}</strong></td></tr>
                            </table>

                            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 18px 0;" />

                            <h3 style="margin-top: 0; color: #0369a1;">Ride Status Summary</h3>
                            <p style="margin: 4px 0; font-size: 14px;"><strong>Route:</strong> ${ride.from} &rarr; ${ride.to} (${formattedDate} at ${ride.time || 'Scheduled'})</p>
                            <p style="margin: 4px 0; font-size: 14px;"><strong>Remaining Open Seats:</strong> ${ride.availableSeats}</p>
                        </div>
                        <div style="background: #f8fafc; padding: 14px 24px; font-size: 12px; color: #64748b; text-align: center;">
                            ATP Prayanam Driver Partner Portal
                        </div>
                    </div>
                `
            }).catch(err => console.error('Driver email failed:', err.message));
        }

        res.status(201).json(booking);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get my bookings
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ passenger: req.user.id })
            .populate({
                path: 'ride',
                populate: { path: 'carOwner', select: 'name phone email' }
            });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { bookRide, getMyBookings };