const express = require('express');
const router = express.Router();
const {
    getAllCustomers,
    getCustomerById,
    searchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer
} = require('../controllers/customerController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

router.get('/search', searchCustomers);
router.get('/', getAllCustomers);
router.get('/:id', getCustomerById);
router.post('/', createCustomer);
router.put('/:id', updateCustomer);
router.delete('/:id', deleteCustomer);

module.exports = router;
