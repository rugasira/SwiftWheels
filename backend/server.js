const express = require('express');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const reservationRoutes = require('./routes/reservationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));

app.use(session({
    secret: process.env.SESSION_SECRET || 'swiftwheels_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/reservations', reservationRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'SwiftWheels VRS API is running' });
});

const createDefaultAdmin = async () => {
    try {
        const [rows] = await pool.query('SELECT * FROM Users WHERE Role = ?', ['Admin']);
        if (rows.length === 0) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);
            await pool.query(
                'INSERT INTO Users (UserName, Password, Role) VALUES (?, ?, ?)',
                ['admin', hashedPassword, 'Admin']
            );
            console.log('Default admin user created (username: admin, password: admin123)');
        }
    } catch (error) {
        console.error('Error creating default admin:', error);
    }
};

app.listen(PORT, async () => {
    console.log(`\n===========================================`);
    console.log(`  SwiftWheels VRS Backend Server`);
    console.log(`  Running on: http://localhost:${PORT}`);
    console.log(`===========================================\n`);
    
    try {
        await pool.query('SELECT 1');
        console.log('✓ MySQL database connected successfully');
        await createDefaultAdmin();
    } catch (error) {
        console.error('✗ Database connection failed:', error.message);
    }
});
