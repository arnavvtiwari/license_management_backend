const express = require('express')
const { registerActivation, getAllActivations, validateActivation } = require('../../controllers/activation/crud')
const router = express.Router()

router.post('/activate', registerActivation);
router.get('/', getAllActivations);
router.post('/validate', validateActivation);

module.exports = router