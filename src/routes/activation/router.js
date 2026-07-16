const express = require('express')
const { registerActivation, getAllActivations, validateActivation, getLatestActivation } = require('../../controllers/activation/crud');
const auth = require('../../middleware/authCheck');
const router = express.Router()

router.post('/activate', registerActivation);
router.get('/', getAllActivations);
router.post('/validate', validateActivation);
router.get('/count', auth, getLatestActivation)

module.exports = router