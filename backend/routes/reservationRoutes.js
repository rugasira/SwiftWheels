const express = require('express');
const router = express.Router();
const {
    getAllReservations,
    getReservationById,
    searchReservations,
    createReservation,
    updateReservation,
    deleteReservation,
    getReport
} = require('../controllers/reservationController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

router.get('/search', searchReservations);
router.get('/report', getReport);
router.get('/', getAllReservations);
router.get('/:id', getReservationById);
router.post('/', createReservation);
router.put('/:id', updateReservation);
router.delete('/:id', deleteReservation);

module.exports = router;
