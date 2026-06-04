const pool = require('../config/db');

const getAllCustomers = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Customer ORDER BY Customer_ID DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching customers.' });
    }
};

const getCustomerById = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Customer WHERE Customer_ID = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Customer not found.' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching customer.' });
    }
};

const searchCustomers = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ message: 'Search query is required.' });
        }
        const searchTerm = `%${q}%`;
        const [rows] = await pool.query(
            `SELECT * FROM Customer 
             WHERE Full_Name LIKE ? OR National_ID LIKE ? OR Phone LIKE ? OR Email LIKE ? OR Address LIKE ?
             ORDER BY Customer_ID DESC`,
            [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error searching customers.' });
    }
};

const createCustomer = async (req, res) => {
    try {
        const { Full_Name, National_ID, Phone, Email, Address } = req.body;

        if (!Full_Name || !National_ID || !Phone) {
            return res.status(400).json({ message: 'Full name, National ID, and Phone are required.' });
        }

        const [result] = await pool.query(
            'INSERT INTO Customer (Full_Name, National_ID, Phone, Email, Address) VALUES (?, ?, ?, ?, ?)',
            [Full_Name, National_ID, Phone, Email || null, Address || null]
        );

        res.status(201).json({
            message: 'Customer created successfully',
            Customer_ID: result.insertId
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'A customer with this National ID already exists.' });
        }
        res.status(500).json({ message: 'Server error creating customer.' });
    }
};

const updateCustomer = async (req, res) => {
    try {
        const { Full_Name, National_ID, Phone, Email, Address } = req.body;
        const { id } = req.params;

        const [result] = await pool.query(
            'UPDATE Customer SET Full_Name = ?, National_ID = ?, Phone = ?, Email = ?, Address = ? WHERE Customer_ID = ?',
            [Full_Name, National_ID, Phone, Email, Address, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Customer not found.' });
        }

        res.json({ message: 'Customer updated successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'A customer with this National ID already exists.' });
        }
        res.status(500).json({ message: 'Server error updating customer.' });
    }
};

const deleteCustomer = async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM Customer WHERE Customer_ID = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Customer not found.' });
        }

        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting customer.' });
    }
};

module.exports = {
    getAllCustomers,
    getCustomerById,
    searchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer
};
