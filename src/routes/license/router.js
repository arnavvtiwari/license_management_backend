const express = require('express');
const router = express.Router();
const { createLicense, updateLicense, getLicense, getLicenseById, getLicenseByUser } = require('../../controllers/license/crud')

router.post('/create', createLicense);
router.patch('/update/:id', updateLicense);
router.get('/list', getLicense);
router.get('/:id', getLicenseById)
router.get('/', getLicenseByUser)

module.exports = router;