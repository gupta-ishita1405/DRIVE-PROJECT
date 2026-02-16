const mongoose = require('mongoose');


function connectToDB() {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log('✅ Connected to MongoDB successfully');
        })
        .catch((error) => {
            console.error('❌ MongoDB connection failed:', error.message);
            process.exit(1);
        });
}

module.exports = connectToDB;