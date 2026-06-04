const pool = require('../config/db');

const getAllVehicles = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Vehicle ORDER BY Vehicle_ID DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching vehicles.' });
    }
};

const getVehicleById = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Vehicle WHERE Vehicle_ID = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching vehicle.' });
    }
};

const searchVehicles = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ message: 'Search query is required.' });
        }
        const searchTerm = `%${q}%`;
        const [rows] = await pool.query(
            `SELECT * FROM Vehicle 
             WHERE Plate_Number LIKE ? OR Brand LIKE ? OR Model LIKE ? OR Vehicle_Type LIKE ? OR Status LIKE ?
             ORDER BY Vehicle_ID DESC`,
            [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error searching vehicles.' });
    }
};

const createVehicle = async (req, res) => {
    try {
        const { Plate_Number, Brand, Model, Year, Vehicle_Type, Purchase_Price, Status } = req.body;

        if (!Plate_Number || !Brand || !Model || !Year || !Vehicle_Type || !Purchase_Price) {
            return res.status(400).json({ message: 'All vehicle fields are required.' });
        }

        const [result] = await pool.query(
            'INSERT INTO Vehicle (Plate_Number, Brand, Model, Year, Vehicle_Type, Purchase_Price, Status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [Plate_Number, Brand, Model, Year, Vehicle_Type, Purchase_Price, Status || 'Available']
        );

        res.status(201).json({
            message: 'Vehicle created successfully',
            Vehicle_ID: result.insertId
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'A vehicle with this Plate Number already exists.' });
        }
        res.status(500).json({ message: 'Server error creating vehicle.' });
    }
};

const updateVehicle = async (req, res) => {
    try {
        const { Plate_Number, Brand, Model, Year, Vehicle_Type, Purchase_Price, Status } = req.body;
        const { id } = req.params;

        const [result] = await pool.query(
            'UPDATE Vehicle SET Plate_Number = ?, Brand = ?, Model = ?, Year = ?, Vehicle_Type = ?, Purchase_Price = ?, Status = ? WHERE Vehicle_ID = ?',
            [Plate_Number, Brand, Model, Year, Vehicle_Type, Purchase_Price, Status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        res.json({ message: 'Vehicle updated successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'A vehicle with this Plate Number already exists.' });
        }
        res.status(500).json({ message: 'Server error updating vehicle.' });
    }
};

const deleteVehicle = async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM Vehicle WHERE Vehicle_ID = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        res.json({ message: 'Vehicle deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting vehicle.' });
    }
};

module.exports = {
    getAllVehicles,
    getVehicleById,
    searchVehicles,
    createVehicle,
    updateVehicle,
    deleteVehicle
};
