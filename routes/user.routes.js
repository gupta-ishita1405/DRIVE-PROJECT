const express = require('express');
const router = express.Router();
const { body,validationResult } = require('express-validator');
const userModel = require('../models/user.models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

router.get('/register', (req, res) => {
    res.render('register');
});

// System check page
router.get('/system-check', (req, res) => {
    res.render('system-check');
});

// Debug console
router.get('/debug', (req, res) => {
    res.render('debug');
});

router.post('/register',
    
    body('email').trim().isEmail().isLength({ min:5  }),
    body('password').trim().isLength({ min: 5 }),
    body('username').trim().isLength({ min: 3}),
    async(req,res)=>{

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ 
            errors: errors.array(),
        message: 'Validation failed',});
    }
    

    try {
        const {username,email,password} = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await userModel.create({
            username,
            email,
            password: hashedPassword,
        }); 

        res.status(201).json({ message: 'User created successfully', user: newUser });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
})

router.get('/login', (req, res) => {
    res.render('login');
});

router.post('/login',
    body('username').trim().isLength({ min: 3 }),
    body('password').trim().isLength({ min: 5 }),
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array(),
                    message: 'Validation failed',
                });
            }

            const { username, password } = req.body;
            const user = await userModel.findOne({ username: username });

            if (!user) {
                return res.status(400).json({ message: 'Invalid username or password' });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(400).json({ message: 'Invalid username or password' });
            }

            const token = jwt.sign({ 
                userId: user._id,
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin
            }, process.env.JWT_SECRET);

            // Set token as HTTP-only cookie (secure for production)
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 24 * 60 * 60 * 1000 // 24 hours
            });

            res.json({ token, user: { username: user.username, email: user.email, isAdmin: user.isAdmin } });
        } catch (error) {
            res.status(500).json({ message: 'Server error', error: error.message });
        }
    }
);

// Dashboard route
router.get('/dashboard', authMiddleware, (req, res) => {
    res.render('dashboard', { user: req.user });
});

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await userModel.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Logout route
router.get('/logout', (req, res) => {
    // Clear the token cookie
    res.clearCookie('token');
    res.render('logout');
});

// Admin dashboard route
router.get('/admin', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const users = await userModel.find().select('-password');
        res.render('admin', { users, adminUser: req.user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get all users (API endpoint)
router.get('/admin/users', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const users = await userModel.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Make user admin (only admin can do this)
router.post('/admin/make-admin/:userId', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await userModel.findByIdAndUpdate(userId, { isAdmin: true }, { new: true });
        res.json({ message: 'User promoted to admin', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Remove admin privileges
router.post('/admin/remove-admin/:userId', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await userModel.findByIdAndUpdate(userId, { isAdmin: false }, { new: true });
        res.json({ message: 'Admin privileges removed', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Delete user (only admin)
router.delete('/admin/users/:userId', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { userId } = req.params;
        await userModel.findByIdAndDelete(userId);
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Admin setup page
router.get('/admin-setup', authMiddleware, (req, res) => {
    res.render('admin-setup', { user: req.user });
});

// Check current user's admin status
router.get('/check-admin', authMiddleware, async (req, res) => {
    try {
        const user = await userModel.findById(req.user.userId);
        res.json({ 
            username: user.username,
            isAdmin: user.isAdmin,
            email: user.email
        });
    } catch (error) {
        res.status(500).json({ message: 'Error checking admin status', error: error.message });
    }
});

// Make current user admin (DEVELOPMENT ONLY - Remove in production)
router.post('/make-me-admin', authMiddleware, async (req, res) => {
    try {
        const user = await userModel.findByIdAndUpdate(
            req.user.userId,
            { isAdmin: true },
            { new: true }
        );
        res.json({ 
            message: '✅ You are now an admin!',
            username: user.username,
            isAdmin: user.isAdmin
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating user', error: error.message });
    }
});

// Get all admins
router.get('/admins-list', authMiddleware, async (req, res) => {
    try {
        const admins = await userModel.find({ isAdmin: true }).select('-password');
        res.json({ 
            adminCount: admins.length,
            admins: admins
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching admins', error: error.message });
    }
});

// === DIAGNOSTIC ENDPOINTS FOR DEBUGGING ===

// Check if cookies are being received
router.get('/test-cookies', (req, res) => {
    res.json({
        message: 'Cookie diagnostic endpoint',
        cookiesReceived: req.cookies,
        allHeaders: req.headers,
        nodeEnv: process.env.NODE_ENV,
        jwtSecretConfigured: !!process.env.JWT_SECRET
    });
});

// Create a test user and return login token
router.get('/create-test-user', async (req, res) => {
    try {
        // Check if test user already exists
        let testUser = await userModel.findOne({ username: 'testuser' });
        
        if (testUser) {
            // User exists, just return their token
            const token = jwt.sign({ 
                userId: testUser._id,
                username: testUser.username,
                email: testUser.email,
                isAdmin: testUser.isAdmin
            }, process.env.JWT_SECRET);
            
            return res.json({
                message: 'Test user already exists',
                username: 'testuser',
                password: 'test123',
                token: token,
                isAdmin: testUser.isAdmin
            });
        }

        // Create new test user
        const hashedPassword = await bcrypt.hash('test123', 10);
        const newUser = new userModel({
            username: 'testuser',
            email: 'test@example.com',
            password: hashedPassword,
            isAdmin: false
        });

        await newUser.save();

        const token = jwt.sign({ 
            userId: newUser._id,
            username: newUser.username,
            email: newUser.email,
            isAdmin: newUser.isAdmin
        }, process.env.JWT_SECRET);

        res.json({
            message: 'Test user created successfully',
            username: 'testuser',
            password: 'test123',
            token: token,
            isAdmin: false
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error creating test user', 
            error: error.message 
        });
    }
});

// Make user admin by email
router.get('/make-admin/:email', async (req, res) => {
    try {
        const user = await userModel.findOneAndUpdate(
            { email: req.params.email },
            { isAdmin: true },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            message: `User ${user.username} is now an admin!`,
            user: {
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin
            }
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error promoting user', 
            error: error.message 
        });
    }
});

// === MONGODB DIAGNOSTIC ENDPOINTS ===

// Check MongoDB connection status
router.get('/db-status', async (req, res) => {
    try {
        const mongoStatus = require('mongoose');
        res.json({
            message: 'MongoDB Connection Status',
            connectionState: mongoStatus.connection.readyState,
            states: {
                '0': 'disconnected',
                '1': 'connected',
                '2': 'connecting',
                '3': 'disconnecting'
            },
            database: mongoStatus.connection.name,
            host: mongoStatus.connection.host,
            port: mongoStatus.connection.port,
            uri: process.env.MONGO_URI
        });
    } catch (error) {
        res.status(500).json({ message: 'Error checking status', error: error.message });
    }
});

// Get all users from MongoDB
router.get('/list-all-users', async (req, res) => {
    try {
        const users = await userModel.find({}).select('-password');
        res.json({
            total: users.length,
            users: users
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
});

// Test MongoDB write operation
router.post('/test-db-write', async (req, res) => {
    try {
        const testUser = new userModel({
            username: 'testdb_' + Date.now(),
            email: 'test_' + Date.now() + '@test.com',
            password: 'testpassword123',
            isAdmin: false
        });

        const saved = await testUser.save();

        res.json({
            message: 'Test data saved successfully!',
            data: saved,
            mongodbUri: process.env.MONGO_URI
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error writing to MongoDB', 
            error: error.message,
            mongodbUri: process.env.MONGO_URI
        });
    }
});

module.exports = router;