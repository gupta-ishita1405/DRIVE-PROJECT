const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/user.models');

async function seedDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        
        for (const userData of testUsers) {
            // Check if user already exists
            const existingUser = await User.findOne({ username: userData.username });
            
            if (existingUser) {
                console.log(`⏭️  User '${userData.username}' already exists, skipping...`);
                continue;
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(userData.password, 10);
            
            // Create user
            const user = await User.create({
                username: userData.username,
                email: userData.email,
                password: hashedPassword,
                isAdmin: userData.isAdmin
            });

            console.log(`✅ Created user: ${userData.username}`);
            console.log(`   Email: ${userData.email}`);
            console.log(`   Password: ${userData.password}`);
            console.log(`   Role: ${userData.isAdmin ? 'ADMIN' : 'USER'}`);
            console.log('');
        }

        console.log('🎉 Database seeding completed!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error.message);
        process.exit(1);
    }
}

seedDatabase();
