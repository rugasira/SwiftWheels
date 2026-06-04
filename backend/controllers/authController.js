const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const login = async (req, res) => {
    try {
        const { UserName, Password } = req.body;

        if (!UserName || !Password) {
            return res.status(400).json({ message: 'Username and password are required.' });
        }

        const [rows] = await pool.query('SELECT * FROM Users WHERE UserName = ?', [UserName]);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        const user = rows[0];
        const isMatch = await bcrypt.compare(Password, user.Password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        req.session.user = {
            User_ID: user.User_ID,
            UserName: user.UserName,
            Role: user.Role
        };

        res.json({
            message: 'Login successful',
            user: req.session.user
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error during login.' });
    }
};

const register = async (req, res) => {
    try {
        const { UserName, Password, Role } = req.body;

        if (!UserName || !Password) {
            return res.status(400).json({ message: 'Username and password are required.' });
        }

        const [existing] = await pool.query('SELECT * FROM Users WHERE UserName = ?', [UserName]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Username already exists.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(Password, salt);

        const [result] = await pool.query(
            'INSERT INTO Users (UserName, Password, Role) VALUES (?, ?, ?)',
            [UserName, hashedPassword, Role || 'Employee']
        );

        res.status(201).json({
            message: 'User registered successfully',
            User_ID: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error during registration.' });
    }
};

const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: 'Error logging out.' });
        }
        res.clearCookie('connect.sid');
        res.json({ message: 'Logged out successfully' });
    });
};

const getSession = (req, res) => {
    if (req.session && req.session.user) {
        res.json({ loggedIn: true, user: req.session.user });
    } else {
        res.json({ loggedIn: false });
    }
};

module.exports = { login, register, logout, getSession };
