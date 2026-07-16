const express = require('express');
const auth = require('../../middleware/authCheck');
const { getNewCustomers, addCustomer, getCustomers } = require('../../controllers/user/crud');
const router = express.Router();

router.get('/new', auth, getNewCustomers);
router.post('/create', auth, addCustomer);
router.get('/list', auth, getCustomers);

module.exports=router
