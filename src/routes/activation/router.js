const express = require('express')
const { registerActivation, getAllActivations } = require('../../controllers/activation/crud')
const router = express.Router()

router.post('/activate', registerActivation);
router.get('/', getAllActivations);

module.exports = router