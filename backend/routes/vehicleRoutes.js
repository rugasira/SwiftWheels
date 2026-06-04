const express = require('express');
const router = express.Router();
const {
    getAllVehicles,
    getVehicleById,
    searchVehicles,
    createVehicle,
    updateVehicle,
    deleteVehicle
} = require('../controllers/vehicleController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

router.get('/search', searchVehicles);
router.get('/', getAllVehicles);
router.get('/:id', getVehicleById);
router.post('/', createVehicle);
router.put('/:id', updateVehicle);
router.delete('/:id', deleteVehicle);

module.exports = router;
