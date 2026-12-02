
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;

// Global Request Logger - Moved to top
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const rideRoutes = require('./routes/rideRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);

// Basic Route
app.get('/', (req, res) => {
  res.send('ATP Prayanam API is running');
});

const startServer = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;
    let connected = false;

    if (mongoUri && !mongoUri.includes('<username>')) {
      console.log('Connecting to configured MongoDB Atlas database...');
      try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
        console.log('✅ Connected successfully to MongoDB Atlas Cloud Database!');
        connected = true;
      } catch (atlasErr) {
        console.error('❌ MongoDB Atlas Connection Failed:', atlasErr.message);
        if (atlasErr.message.includes('authentication failed')) {
          console.error('👉 Please check your MongoDB Atlas Database username & password under "Database Access" in Atlas.');
        }
      }
    }

    if (!connected) {
      console.log('Starting Embedded MongoDB in-memory database as active fallback...');
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        const fallbackUri = mongod.getUri();
        await mongoose.connect(fallbackUri);
        console.log('✅ Connected to Embedded Database successfully!');
        connected = true;
      } catch (memErr) {
        console.error('Could not start fallback database:', memErr.message);
      }
    }

      // Seed initial data if empty
      const User = require('./models/User');
      const Ride = require('./models/Ride');
      const bcrypt = require('bcryptjs');

      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('Seeding initial demo data...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        const adminUser = await User.create({
          name: 'Admin User',
          email: 'admin@atp.com',
          password: hashedPassword,
          role: 'admin',
          phone: '9876543210'
        });

        const carOwner = await User.create({
          name: 'Ravi Kumar',
          email: 'owner@atp.com',
          password: hashedPassword,
          role: 'car_owner',
          phone: '9123456780'
        });

        const passenger = await User.create({
          name: 'Priya Sharma',
          email: 'passenger@atp.com',
          password: hashedPassword,
          role: 'passenger',
          phone: '9988776655'
        });

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        await Ride.create([
          {
            carOwner: carOwner._id,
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
            price: 550,
            luggage: true,
            contact: '9123456780',
            comments: 'Spacious AC Innova, pickup from Gachibowli ORR junction, direct drop at Clock Tower.',
            status: 'ACTIVE'
          },
          {
            carOwner: carOwner._id,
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
            price: 600,
            luggage: true,
            contact: '9123456780',
            comments: 'Smooth highway drive with AC, departure from Hebbal Esteem Mall.',
            status: 'ACTIVE'
          },
          {
            carOwner: carOwner._id,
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
            price: 550,
            luggage: true,
            contact: '9123456780',
            comments: 'Plush Captain seats, luggage space available, direct drop at Majestic & Silk Board.',
            status: 'ACTIVE'
          },
          {
            carOwner: carOwner._id,
            from: 'Kurnool',
            to: 'Anantapur',
            via: ['Dhone', 'Gooty'],
            date: tomorrow,
            time: '11:00',
            vehicleDetails: { 
              model: 'Maruti Swift Dzire (Compact Hatch/Sedan)', 
              plateNumber: 'AP 21 Q 4567',
              vehicleType: 'hatchback_4',
              totalCapacity: 4,
              offeredSeats: ['1A', '2A', '2B', '2C']
            },
            availableSeats: 3,
            bookedSeatIds: ['2C'],
            price: 350,
            luggage: false,
            contact: '9123456780',
            comments: 'Quick express trip, non-smoking vehicle, pickup from Kurnool Bus Stand.',
            status: 'ACTIVE'
          }
        ]);
        console.log('Demo accounts & sample rides seeded successfully!');
        console.log('Demo Logins (Password: password123):');
        console.log('  Admin:      admin@atp.com');
        console.log('  Car Owner:  owner@atp.com');
        console.log('  Passenger:  passenger@atp.com');
      }

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Server startup error:', err);
  }
};

startServer();
