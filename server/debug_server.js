const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const runDebug = async () => {
    try {
        console.log('1. Connecting to MongoDB...');
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing in .env');
        }
        await mongoose.connect(process.env.MONGO_URI);
        console.log('   MongoDB Connected!');

        console.log('2. Checking Users...');
        const users = await User.find({});
        console.log(`   Found ${users.length} users.`);
        users.forEach(u => {
            console.log(`   - User: ${u.email}, Role: ${u.role}, Phone: ${u.phone || 'MISSING'}`);
        });

        if (users.length === 0) {
            console.log('   WARNING: No users found. Registration might have failed or DB is empty.');
        }

        console.log('3. Test Complete.');
        process.exit(0);
    } catch (error) {
        console.error('DEBUG ERROR:', error);
        process.exit(1);
    }
};

runDebug();
