const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Ride = require('./models/Ride');
const Booking = require('./models/Booking');
const Feedback = require('./models/Feedback');
const Ticket = require('./models/Ticket');

const seedAll = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb+srv://janmikajayam:janmikajayam123@cluster0.zzycxtp.mongodb.net/atp_prayanam?retryWrites=true&w=majority&appName=Cluster0';
        console.log('🍃 Connecting to MongoDB Atlas for comprehensive seeding...');
        await mongoose.connect(mongoUri);
        console.log('✅ Connected to MongoDB Atlas!');

        // Clear existing data to ensure clean fresh state
        console.log('🧹 Clearing old collections...');
        await Promise.all([
            User.deleteMany({}),
            Ride.deleteMany({}),
            Booking.deleteMany({}),
            Feedback.deleteMany({}),
            Ticket.deleteMany({})
        ]);

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        console.log('👤 Seeding Users (Admin, Drivers & Passengers)...');
        // 1. Users
        const admin = await User.create({
            name: 'Admin Command',
            email: 'admin@atp.com',
            password: hashedPassword,
            role: 'admin',
            phone: '9876543210'
        });

        const driver1 = await User.create({
            name: 'Ravi Kumar',
            email: 'owner@atp.com',
            password: hashedPassword,
            role: 'car_owner',
            phone: '9123456780'
        });

        const driver2 = await User.create({
            name: 'Venkatesh Naidu',
            email: 'venkatesh@atp.com',
            password: hashedPassword,
            role: 'car_owner',
            phone: '9876501234'
        });

        const driver3 = await User.create({
            name: 'Srinivas Rao',
            email: 'srinivas@atp.com',
            password: hashedPassword,
            role: 'car_owner',
            phone: '9848012345'
        });

        const driver4 = await User.create({
            name: 'Kiran Reddy',
            email: 'kiran@atp.com',
            password: hashedPassword,
            role: 'car_owner',
            phone: '9955112233'
        });

        const passenger1 = await User.create({
            name: 'Priya Sharma',
            email: 'passenger@atp.com',
            password: hashedPassword,
            role: 'passenger',
            phone: '9988776655'
        });

        const passenger2 = await User.create({
            name: 'Ananya Deshmukh',
            email: 'ananya@atp.com',
            password: hashedPassword,
            role: 'passenger',
            phone: '9876543211'
        });

        const passenger3 = await User.create({
            name: 'Karthik Varma',
            email: 'karthik@atp.com',
            password: hashedPassword,
            role: 'passenger',
            phone: '9123498765'
        });

        const passenger4 = await User.create({
            name: 'Sneha Patel',
            email: 'sneha@atp.com',
            password: hashedPassword,
            role: 'passenger',
            phone: '9988112233'
        });

        console.log('🚗 Seeding Rides with Indian RHD Vehicle Layouts...');
        // Dates (Today, Tomorrow, Day After Tomorrow)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const dayAfter = new Date(today);
        dayAfter.setDate(dayAfter.getDate() + 2);

        // 2. Rides
        const ride1 = await Ride.create({
            carOwner: driver1._id,
            from: 'Hyderabad',
            to: 'Anantapur',
            via: ['Kurnool', 'Gooty'],
            date: tomorrow,
            time: '07:30',
            vehicleDetails: { 
                model: 'Toyota Innova Crysta 2.4 VX (7-Seater)', 
                plateNumber: 'AP 02 AB 1234',
                vehicleType: 'suv_7',
                totalCapacity: 6,
                offeredSeats: ['1A', '2A', '2B', '2C', '3A', '3B']
            },
            availableSeats: 4,
            bookedSeatIds: ['1A', '2C'],
            passengers: [passenger1._id, passenger2._id],
            price: 550,
            luggage: true,
            contact: driver1.phone,
            comments: 'Spacious AC Innova, pickup from Gachibowli ORR junction, direct drop at Clock Tower.',
            status: 'ACTIVE'
        });

        const ride2 = await Ride.create({
            carOwner: driver2._id,
            from: 'Bangalore',
            to: 'Anantapur',
            via: ['Chikkaballapur', 'Bagepalli', 'Penukonda'],
            date: tomorrow,
            time: '09:00',
            vehicleDetails: { 
                model: 'Honda City ZX (4-Seater Sedan)', 
                plateNumber: 'KA 03 CD 5678',
                vehicleType: 'sedan_4',
                totalCapacity: 4,
                offeredSeats: ['1A', '2A', '2B', '2C']
            },
            availableSeats: 3,
            bookedSeatIds: ['1A'],
            passengers: [passenger3._id],
            price: 600,
            luggage: true,
            contact: driver2.phone,
            comments: 'Smooth highway drive with AC, departure from Hebbal Esteem Mall.',
            status: 'ACTIVE'
        });

        const ride3 = await Ride.create({
            carOwner: driver3._id,
            from: 'Anantapur',
            to: 'Bangalore',
            via: ['Penukonda', 'Bagepalli'],
            date: tomorrow,
            time: '16:00',
            vehicleDetails: { 
                model: 'Maruti XL6 / Ertiga (6-Seater Captain Seats)', 
                plateNumber: 'AP 02 XY 9999',
                vehicleType: 'suv_6',
                totalCapacity: 5,
                offeredSeats: ['1A', '2A', '2B', '3A', '3B']
            },
            availableSeats: 4,
            bookedSeatIds: ['2A'],
            passengers: [passenger4._id],
            price: 550,
            luggage: true,
            contact: driver3.phone,
            comments: 'Plush Captain seats, luggage space available, direct drop at Majestic & Silk Board.',
            status: 'ACTIVE'
        });

        const ride4 = await Ride.create({
            carOwner: driver4._id,
            from: 'Kurnool',
            to: 'Anantapur',
            via: ['Dhone', 'Gooty'],
            date: today,
            time: '11:00',
            vehicleDetails: { 
                model: 'Maruti Swift Dzire (Compact Sedan)', 
                plateNumber: 'AP 21 Q 4567',
                vehicleType: 'hatchback_4',
                totalCapacity: 4,
                offeredSeats: ['1A', '2A', '2B', '2C']
            },
            availableSeats: 3,
            bookedSeatIds: ['2C'],
            passengers: [passenger1._id],
            price: 350,
            luggage: false,
            contact: driver4.phone,
            comments: 'Quick express trip, non-smoking vehicle, pickup from Kurnool Bus Stand.',
            status: 'ACTIVE'
        });

        const ride5 = await Ride.create({
            carOwner: driver1._id,
            from: 'Chennai',
            to: 'Anantapur',
            via: ['Tirupati', 'Pileru', 'Kadiri'],
            date: dayAfter,
            time: '06:00',
            vehicleDetails: { 
                model: 'Mahindra XUV700 AX7 (7-Seater)', 
                plateNumber: 'TN 09 AZ 8888',
                vehicleType: 'suv_7',
                totalCapacity: 6,
                offeredSeats: ['1A', '2A', '2B', '2C', '3A', '3B']
            },
            availableSeats: 5,
            bookedSeatIds: ['1A'],
            passengers: [passenger2._id],
            price: 750,
            luggage: true,
            contact: driver1.phone,
            comments: 'Panoramic sunroof, fastag express, pickup from Koyambedu / CMBT.',
            status: 'ACTIVE'
        });

        const ride6 = await Ride.create({
            carOwner: driver2._id,
            from: 'Anantapur',
            to: 'Hyderabad',
            via: ['Gooty', 'Dhone', 'Kurnool', 'Shadnagar'],
            date: dayAfter,
            time: '14:30',
            vehicleDetails: { 
                model: 'Hyundai Creta SX (5-Seater SUV)', 
                plateNumber: 'AP 02 EE 7777',
                vehicleType: 'sedan_4',
                totalCapacity: 4,
                offeredSeats: ['1A', '2A', '2B', '2C']
            },
            availableSeats: 4,
            bookedSeatIds: [],
            price: 550,
            luggage: true,
            contact: driver2.phone,
            comments: 'Afternoon express ride, drop at Shamshabad Airport / Gachibowli.',
            status: 'ACTIVE'
        });

        const ride7 = await Ride.create({
            carOwner: driver3._id,
            from: 'Tirupati',
            to: 'Anantapur',
            via: ['Pakala', 'Pileru', 'Madanapalle', 'Kadiri'],
            date: tomorrow,
            time: '15:00',
            vehicleDetails: { 
                model: 'Tata Nexon Fearless (Compact SUV)', 
                plateNumber: 'AP 03 TR 4321',
                vehicleType: 'hatchback_4',
                totalCapacity: 4,
                offeredSeats: ['1A', '2A', '2B', '2C']
            },
            availableSeats: 4,
            bookedSeatIds: [],
            price: 450,
            luggage: true,
            contact: driver3.phone,
            comments: 'Temple return trip, direct drop at Anantapur Clock Tower.',
            status: 'ACTIVE'
        });

        console.log('🎫 Seeding Bookings & M-Tickets...');
        // 3. Bookings
        const booking1 = await Booking.create({
            ride: ride1._id,
            passenger: passenger1._id,
            seatsBooked: 1,
            status: 'CONFIRMED',
            ticketId: 'Seat 1A'
        });

        const booking2 = await Booking.create({
            ride: ride1._id,
            passenger: passenger2._id,
            seatsBooked: 1,
            status: 'CONFIRMED',
            ticketId: 'Seat 2C'
        });

        const booking3 = await Booking.create({
            ride: ride2._id,
            passenger: passenger3._id,
            seatsBooked: 1,
            status: 'CONFIRMED',
            ticketId: 'Seat 1A'
        });

        const booking4 = await Booking.create({
            ride: ride3._id,
            passenger: passenger4._id,
            seatsBooked: 1,
            status: 'CONFIRMED',
            ticketId: 'Seat 2A'
        });

        const booking5 = await Booking.create({
            ride: ride4._id,
            passenger: passenger1._id,
            seatsBooked: 1,
            status: 'CONFIRMED',
            ticketId: 'Seat 2C'
        });

        console.log('⭐ Seeding Feedback & Reviews...');
        // 4. Feedback
        await Feedback.create([
            {
                booking: booking1._id,
                passenger: passenger1._id,
                ride: ride1._id,
                rating: 5,
                comment: 'Very polite driver, AC was comfortable and reached Anantapur on time!'
            },
            {
                booking: booking2._id,
                passenger: passenger2._id,
                ride: ride1._id,
                rating: 5,
                comment: 'Comfortable Innova ride, great driving on the expressway.'
            },
            {
                booking: booking3._id,
                passenger: passenger3._id,
                ride: ride2._id,
                rating: 4,
                comment: 'Smooth journey from Hebbal to Anantapur. Recommended!'
            },
            {
                booking: booking5._id,
                passenger: passenger1._id,
                ride: ride4._id,
                rating: 2,
                comment: 'Driver was 20 minutes late to pickup spot at Kurnool bus stand.'
            }
        ]);

        console.log('🛡️ Seeding Admin Support Tickets & Escalations...');
        // 5. Tickets
        await Ticket.create([
            {
                raisedBy: passenger1._id,
                ride: ride4._id,
                description: 'Auto-generated ticket from bad feedback (Rating: 2): Driver was 20 minutes late to pickup spot at Kurnool bus stand.',
                status: 'OPEN'
            },
            {
                raisedBy: passenger3._id,
                ride: ride2._id,
                description: 'Passenger inquiry: Left water bottle in vehicle glove compartment.',
                status: 'RESOLVED',
                resolution: 'Contacted driver Srinivas Rao. Item safely recovered and handed over at drop point.'
            },
            {
                raisedBy: passenger4._id,
                ride: ride3._id,
                description: 'Auto-generated ticket: AC cooling was weak during the afternoon journey.',
                status: 'OPEN'
            }
        ]);

        console.log('\n======================================================');
        console.log('🎉 ALL 5 DATABASE COLLECTIONS SEEDED IN MONGODB ATLAS!');
        console.log('======================================================');
        console.log('📊 Summary:');
        console.log(`  • Users:     ${await User.countDocuments()} (Admin, 4 Drivers, 4 Passengers)`);
        console.log(`  • Rides:     ${await Ride.countDocuments()} (Active Intercity routes with RHD seat layouts)`);
        console.log(`  • Bookings:  ${await Booking.countDocuments()} (M-Tickets & Seat reservations)`);
        console.log(`  • Feedback:  ${await Feedback.countDocuments()} (Passenger reviews & star ratings)`);
        console.log(`  • Tickets:   ${await Ticket.countDocuments()} (Customer escalations & resolutions)`);
        console.log('======================================================\n');

        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding Error:', err);
        process.exit(1);
    }
};

seedAll();
