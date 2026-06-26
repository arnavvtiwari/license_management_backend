const express = require('express');
const router = express.Router();
const licenseRouter = require('./license/router')
const activationRouter = require('./activation/router')

router.use('/license',licenseRouter);
router.use('/activation', activationRouter)

module.exports = router;