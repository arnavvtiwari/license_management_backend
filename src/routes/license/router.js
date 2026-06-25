const express = require('express');
const router = express.Router();
const { createLicense, updateLicense, getLicense, getLicenseById } = require('../../controllers/license/crud')

router.post('/create', createLicense);
router.patch('/update/:id', updateLicense);
router.get('/list', getLicense);
router.get('/:id', getLicenseById)

module.exports = router;