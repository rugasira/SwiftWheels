const pool = require('../config/db');

const getAllReservations = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT rr.*, c.Full_Name, c.National_ID, c.Phone,
                    v.Plate_Number, v.Brand, v.Model, v.Year, v.Vehicle_Type,
                    u.UserName
             FROM Reservation_Rental rr
             JOIN Customer c ON rr.Customer_ID = c.Customer_ID
             JOIN Vehicle v ON rr.Vehicle_ID = v.Vehicle_ID
             JOIN Users u ON rr.User_ID = u.User_ID
             ORDER BY rr.Reservation_Rental_ID DESC`
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching reservations.' });
    }
};

const getReservationById = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT rr.*, c.Full_Name, c.National_ID, c.Phone,
                    v.Plate_Number, v.Brand, v.Model, v.Year, v.Vehicle_Type,
                    u.UserName
             FROM Reservation_Rental rr
             JOIN Customer c ON rr.Customer_ID = c.Customer_ID
             JOIN Vehicle v ON rr.Vehicle_ID = v.Vehicle_ID
             JOIN Users u ON rr.User_ID = u.User_ID
             WHERE rr.Reservation_Rental_ID = ?`,
            [req.params.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Reservation/Rental not found.' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching reservation.' });
    }
};

const searchReservations = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ message: 'Search query is required.' });
        }
        const searchTerm = `%${q}%`;
        const [rows] = await pool.query(
            `SELECT rr.*, c.Full_Name, c.National_ID, c.Phone,
                    v.Plate_Number, v.Brand, v.Model, v.Year, v.Vehicle_Type,
                    u.UserName
             FROM Reservation_Rental rr
             JOIN Customer c ON rr.Customer_ID = c.Customer_ID
             JOIN Vehicle v ON rr.Vehicle_ID = v.Vehicle_ID
             JOIN Users u ON rr.User_ID = u.User_ID
             WHERE c.Full_Name LIKE ? OR c.National_ID LIKE ? OR v.Plate_Number LIKE ? 
                   OR v.Brand LIKE ? OR rr.Reservation_Status LIKE ? OR rr.Rental_Status LIKE ?
             ORDER BY rr.Reservation_Rental_ID DESC`,
            [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error searching reservations.' });
    }
};

const createReservation = async (req, res) => {
    try {
        const {
            Customer_ID, Vehicle_ID,
            Reservation_Date, Start_Date, End_Date, Reservation_Status,
            Rental_Date, Return_Date, Rental_Fee, Rental_Status
        } = req.body;

        if (!Customer_ID || !Vehicle_ID) {
            return res.status(400).json({ message: 'Customer and Vehicle are required.' });
        }

        const User_ID = req.session.user.User_ID;

        const [result] = await pool.query(
            `INSERT INTO Reservation_Rental 
             (Customer_ID, Vehicle_ID, User_ID, Reservation_Date, Start_Date, End_Date, 
              Reservation_Status, Rental_Date, Return_Date, Rental_Fee, Rental_Status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [Customer_ID, Vehicle_ID, User_ID,
             Reservation_Date || null, Start_Date || null, End_Date || null,
             Reservation_Status || 'Pending',
             Rental_Date || null, Return_Date || null, Rental_Fee || null,
             Rental_Status || 'Not Started']
        );

        res.status(201).json({
            message: 'Reservation/Rental created successfully',
            Reservation_Rental_ID: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error creating reservation.' });
    }
};

const updateReservation = async (req, res) => {
    try {
        const {
            Customer_ID, Vehicle_ID,
            Reservation_Date, Start_Date, End_Date, Reservation_Status,
            Rental_Date, Return_Date, Rental_Fee, Rental_Status
        } = req.body;
        const { id } = req.params;

        const [result] = await pool.query(
            `UPDATE Reservation_Rental SET 
             Customer_ID = ?, Vehicle_ID = ?,
             Reservation_Date = ?, Start_Date = ?, End_Date = ?,
             Reservation_Status = ?, Rental_Date = ?, Return_Date = ?,
             Rental_Fee = ?, Rental_Status = ?
             WHERE Reservation_Rental_ID = ?`,
            [Customer_ID, Vehicle_ID,
             Reservation_Date || null, Start_Date || null, End_Date || null,
             Reservation_Status, Rental_Date || null, Return_Date || null,
             Rental_Fee || null, Rental_Status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Reservation/Rental not found.' });
        }

        res.json({ message: 'Reservation/Rental updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error updating reservation.' });
    }
};

const deleteReservation = async (req, res) => {
    try {
        const [result] = await pool.query(
            'DELETE FROM Reservation_Rental WHERE Reservation_Rental_ID = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Reservation/Rental not found.' });
        }

        res.json({ message: 'Reservation/Rental deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting reservation.' });
    }
};

const getReport = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT 
                c.Full_Name AS Customer_Full_Name,
                c.National_ID AS Customer_National_ID,
                c.Phone AS Customer_Phone,
                v.Plate_Number AS Vehicle_Plate_Number,
                v.Brand AS Vehicle_Brand,
                v.Model AS Vehicle_Model,
                v.Year AS Vehicle_Year,
                v.Vehicle_Type,
                rr.Reservation_Date,
                rr.Start_Date AS Rental_Start_Date,
                rr.End_Date AS Rental_End_Date,
                rr.Reservation_Status,
                rr.Rental_Date,
                rr.Return_Date,
                rr.Rental_Fee,
                rr.Rental_Status
             FROM Reservation_Rental rr
             JOIN Customer c ON rr.Customer_ID = c.Customer_ID
             JOIN Vehicle v ON rr.Vehicle_ID = v.Vehicle_ID
             ORDER BY rr.Reservation_Date DESC`
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error generating report.' });
    }
};

module.exports = {
    getAllReservations,
    getReservationById,
    searchReservations,
    createReservation,
    updateReservation,
    deleteReservation,
    getReport
};
